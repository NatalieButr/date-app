'use client';

import { z } from 'zod';

import { splitSseBuffer } from './useSseStream';

/** One Anthropic streaming event that carries generated text; every other event is ignored. */
const TextDeltaEventSchema = z.object({
  type: z.literal('content_block_delta'),
  delta: z.object({ type: z.literal('text_delta'), text: z.string() }),
});

/** Returns the text of a `data:` payload, or `null` if it is not valid JSON or carries no text. */
function textFromPayload(payload: string): string | null {
  let json: unknown;
  try {
    json = JSON.parse(payload);
  } catch {
    return null;
  }
  const parsed = TextDeltaEventSchema.safeParse(json);
  return parsed.success ? parsed.data.delta.text : null;
}

/**
 * Reads a raw Anthropic SSE body (`content_block_delta` / `text_delta` events, optional `[DONE]`)
 * and calls `onToken` for every piece of text. For the `step | final | error` protocol use `useSseStream`.
 * Lines split across network chunks are buffered; malformed lines are skipped.
 * Rejects if the stream fails or the request is aborted; the caller owns the `AbortSignal`.
 */
export async function streamTextDeltas(
  body: ReadableStream<Uint8Array>,
  onToken: (text: string) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finished = false;

  while (!finished) {
    const { done, value } = await reader.read();
    // On `done` flush the decoder and treat an unterminated last line as complete.
    buffer += done ? `${decoder.decode()}\n` : decoder.decode(value, { stream: true });
    const { payloads, rest } = splitSseBuffer(buffer);
    buffer = rest;

    for (const payload of payloads) {
      if (payload === '[DONE]') {
        finished = true;
        break;
      }
      const text = textFromPayload(payload);
      if (text !== null) onToken(text);
    }
    if (done) finished = true;
  }

  await reader.cancel().catch(() => undefined);
}
