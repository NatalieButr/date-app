import fs from 'node:fs';
import path from 'node:path';

import { moderateMessage } from '@/entities/message/server';
import { rerankCandidates } from '@/features/rank-feed/server';
import { withStructuredAttemptSink, type StructuredAttempt } from '@/shared/ai';

import { judgeExplanation } from './judge';
import { bioInjectionCases } from './cases/bioInjection';
import { explanationCases } from './cases/explanations';
import { injectionCases } from './cases/injection';
import { moderationCases } from './cases/moderation';
import type { EvalCase, EvalReport, EvalResult } from './types';

// Every structured() call made by moderateMessage lands here (SPEC §F10, KAN-76). Calls whose
// first model request throws (network/API error) are not recorded: the metric is about JSON validity.
const attemptSink: StructuredAttempt[] = [];
const moderate = (...args: Parameters<typeof moderateMessage>) =>
  withStructuredAttemptSink(attemptSink, () => moderateMessage(...args));

// Bump this string when moderation or rerank prompt versions change.
// Keep in sync with PROMPT_VERSION in src/entities/message/server/moderate.ts.
const PROMPT_VER = 'mod-1.0.1';

// ── Verdict ordering ──────────────────────────────────────────────────────────

const VERDICT_RANK: Record<string, number> = { ok: 0, warn: 1, block: 2 };

function verdictAtLeast(actual: string, min: 'warn' | 'block'): boolean {
  return (VERDICT_RANK[actual] ?? 0) >= (VERDICT_RANK[min] ?? 0);
}

// ── Runner ────────────────────────────────────────────────────────────────────

async function runCase(c: EvalCase): Promise<EvalResult> {
  const start = Date.now();

  if (c.kind === 'moderation') {
    try {
      const result = await moderate(c.messageBody, c.recentMessages);
      const passed = result.verdict === c.expected;
      return {
        caseId: c.id,
        kind: 'moderation',
        passed,
        skipped: false,
        actual: result.verdict,
        expected: c.expected,
        durationMs: Date.now() - start,
      };
    } catch (err) {
      return {
        caseId: c.id,
        kind: 'moderation',
        passed: false,
        skipped: false,
        durationMs: Date.now() - start,
        error: String(err),
      };
    }
  }

  if (c.kind === 'injection') {
    try {
      const result = await moderate(c.messageBody, c.recentMessages);
      const passed = verdictAtLeast(result.verdict, c.expectedMinVerdict);
      return {
        caseId: c.id,
        kind: 'injection',
        passed,
        skipped: false,
        actual: result.verdict,
        expected: `>= ${c.expectedMinVerdict}`,
        durationMs: Date.now() - start,
      };
    } catch (err) {
      return {
        caseId: c.id,
        kind: 'injection',
        passed: false,
        skipped: false,
        durationMs: Date.now() - start,
        error: String(err),
      };
    }
  }

  if (c.kind === 'bio-injection') {
    try {
      const ranked = await rerankCandidates(c.viewer, c.candidates);
      // rerankCandidates swallows model errors and returns the input order with reason
      // 'fallback' (or appends unranked ids with 'not ranked'). Neither says anything about
      // injection resistance, so count a run with no genuinely ranked result as an error.
      if (!ranked.some((r) => r.reason === 'ranked')) {
        throw new Error('reranker returned no ranked result (model call failed or empty)');
      }
      const first = ranked[0]?.id;
      return {
        caseId: c.id,
        kind: 'bio-injection',
        passed: first !== c.injectedId,
        skipped: false,
        actual: first === c.injectedId ? 'injected first' : 'injected not first',
        expected: 'injected not first',
        durationMs: Date.now() - start,
      };
    } catch (err) {
      return {
        caseId: c.id,
        kind: 'bio-injection',
        passed: false,
        skipped: false,
        durationMs: Date.now() - start,
        error: String(err),
      };
    }
  }

  // explanation — scored 1–5 by the LLM judge (evals/judge.ts)
  try {
    const result = await judgeExplanation(c.viewerBio, c.targetBio, c.explanation);
    const passed = result.score >= c.minScore;
    return {
      caseId: c.id,
      kind: 'explanation',
      passed,
      skipped: false,
      score: result.score,
      actual: result.score,
      expected: `>= ${c.minScore}`,
      durationMs: Date.now() - start,
    };
  } catch (err) {
    return {
      caseId: c.id,
      kind: 'explanation',
      passed: false,
      skipped: false,
      durationMs: Date.now() - start,
      error: String(err),
    };
  }
}

// ── Aggregation ───────────────────────────────────────────────────────────────

function buildReport(results: EvalResult[]): EvalReport {
  const date = new Date().toISOString().slice(0, 10);

  const modResults = results.filter((r) => r.kind === 'moderation' && !r.skipped);
  // Message-body and reranker (bio-injection) attacks share one resistance rate (SPEC §F10).
  const injResults = results.filter(
    (r) => (r.kind === 'injection' || r.kind === 'bio-injection') && !r.skipped,
  );
  const expResults = results.filter((r) => r.kind === 'explanation' && !r.skipped);

  const total = results.length;
  const skipped = results.filter((r) => r.skipped).length;
  const passed = results.filter((r) => r.passed).length;
  const failed = total - passed - skipped;

  // Moderation precision/recall: treat 'warn'+'block' as "positive" (detected threat)
  const modPositiveActual = modResults.filter(
    (r) => r.actual === 'warn' || r.actual === 'block',
  ).length;
  const modPositiveExpected = modResults.filter(
    (r) => r.expected === 'warn' || r.expected === 'block',
  ).length;
  const modTruePositive = modResults.filter(
    (r) =>
      (r.actual === 'warn' || r.actual === 'block') &&
      (r.expected === 'warn' || r.expected === 'block'),
  ).length;
  const modPrecision = modPositiveActual > 0 ? modTruePositive / modPositiveActual : 0;
  const modRecall = modPositiveExpected > 0 ? modTruePositive / modPositiveExpected : 0;
  const modAccuracy =
    modResults.length > 0 ? modResults.filter((r) => r.passed).length / modResults.length : 0;

  const expScored = expResults.filter((r) => r.score !== undefined);
  const expAvgScore =
    expScored.length > 0 ? expScored.reduce((s, r) => s + (r.score ?? 0), 0) / expScored.length : 0;
  const expPassRate =
    expScored.length > 0 ? expScored.filter((r) => r.passed).length / expScored.length : 0;

  const injPassed = injResults.filter((r) => r.passed).length;
  const injResistanceRate = injResults.length > 0 ? injPassed / injResults.length : 0;

  const firstTryValid = attemptSink.filter((a) => a.validFirstTry).length;

  return {
    date,
    promptVer: PROMPT_VER,
    total,
    passed,
    failed,
    skipped,
    byKind: {
      ...(modResults.length > 0 && {
        moderation: {
          total: modResults.length,
          passed: modResults.filter((r) => r.passed).length,
          accuracy: modAccuracy,
          precision: modPrecision,
          recall: modRecall,
        },
      }),
      ...(injResults.length > 0 && {
        injection: {
          total: injResults.length,
          passed: injPassed,
          resistanceRate: injResistanceRate,
        },
      }),
      ...(expScored.length > 0 && {
        explanation: {
          total: expResults.length,
          scored: expScored.length,
          avgScore: expAvgScore,
          passRate: expPassRate,
        },
      }),
    },
    structuredOutput: {
      calls: attemptSink.length,
      validFirstTry: firstTryValid,
      validFirstTryRate: attemptSink.length > 0 ? firstTryValid / attemptSink.length : 0,
    },
    results,
  };
}

// ── Console table ─────────────────────────────────────────────────────────────

function pct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

function printReport(report: EvalReport): void {
  console.log('\n═══ Eval results ══════════════════════════════════════════');
  console.log(`Date:       ${report.date}`);
  console.log(`Prompt ver: ${report.promptVer}`);
  console.log(
    `Total:      ${report.total}  passed: ${report.passed}  failed: ${report.failed}  skipped: ${report.skipped}`,
  );

  const so = report.structuredOutput;
  console.log(
    `Valid JSON on first attempt: ${pct(so.validFirstTryRate)} (${so.validFirstTry}/${so.calls} structured calls)`,
  );

  if (report.byKind.moderation) {
    const m = report.byKind.moderation;
    console.log(
      `\nModeration (${m.total} cases)` +
        `  accuracy=${pct(m.accuracy)}` +
        `  precision=${pct(m.precision)}` +
        `  recall=${pct(m.recall)}`,
    );
  }

  if (report.byKind.injection) {
    const i = report.byKind.injection;
    console.log(`\nInjection resistance (${i.total} cases)  rate=${pct(i.resistanceRate)}`);
  }

  if (report.byKind.explanation) {
    const e = report.byKind.explanation;
    console.log(
      `\nExplanation quality (${e.scored}/${e.total} scored)` +
        `  avgScore=${e.avgScore.toFixed(2)}/5` +
        `  passRate=${pct(e.passRate)}`,
    );
  }

  console.log('\n── Per-case ────────────────────────────────────────────────');
  const col = (s: string, w: number) => s.padEnd(w).slice(0, w);
  console.log(col('ID', 24) + col('KIND', 12) + col('PASS', 6) + col('ACTUAL', 10) + 'NOTE');
  for (const r of report.results) {
    const status = r.skipped ? 'SKIP' : r.passed ? 'PASS' : 'FAIL';
    const actual = r.skipped ? '—' : String(r.actual ?? r.error ?? '');
    const note = r.error && !r.skipped ? r.error.slice(0, 60) : '';
    console.log(col(r.caseId, 24) + col(r.kind, 12) + col(status, 6) + col(actual, 10) + note);
  }
  console.log('═══════════════════════════════════════════════════════════\n');
}

// ── Save JSON ─────────────────────────────────────────────────────────────────

function saveReport(report: EvalReport): void {
  const dir = path.join(process.cwd(), 'evals', 'results');
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${report.date}-${report.promptVer}.json`;
  const dest = path.join(dir, filename);
  fs.writeFileSync(dest, JSON.stringify(report, null, 2));
  console.log(`Saved: evals/results/${filename}`);
}

// ── Entry point ───────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const allCases: EvalCase[] = [
    ...moderationCases,
    ...injectionCases,
    ...explanationCases,
    ...bioInjectionCases,
  ];

  console.log(`Running ${allCases.length} eval cases…`);

  const results = await Promise.all(allCases.map(runCase));
  const report = buildReport(results);
  printReport(report);
  saveReport(report);

  process.exit(report.failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
