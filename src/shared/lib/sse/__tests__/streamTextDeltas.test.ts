import { describe, expect, it } from 'vitest';

import { streamTextDeltas } from '../streamTextDeltas';

function bodyOf(...chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

const delta = (text: string) =>
  `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } })}\n\n`;

async function collect(body: ReadableStream<Uint8Array>): Promise<string[]> {
  const tokens: string[] = [];
  await streamTextDeltas(body, (t) => tokens.push(t));
  return tokens;
}

describe('streamTextDeltas', () => {
  it('emits the text of every text_delta event in order', async () => {
    expect(await collect(bodyOf(delta('Hel'), delta('lo')))).toEqual(['Hel', 'lo']);
  });

  it('reassembles an event split across network chunks', async () => {
    const line = delta('split');
    const cut = Math.floor(line.length / 2);
    expect(await collect(bodyOf(line.slice(0, cut), line.slice(cut)))).toEqual(['split']);
  });

  it('keeps a multi-byte character split across chunks intact', async () => {
    const bytes = new TextEncoder().encode(delta('é'));
    const cut = bytes.indexOf(0xc3) + 1; // between the two bytes of "é"
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, cut));
        controller.enqueue(bytes.slice(cut));
        controller.close();
      },
    });
    expect(await collect(body)).toEqual(['é']);
  });

  it('stops at [DONE] and ignores what follows', async () => {
    expect(await collect(bodyOf(delta('a'), 'data: [DONE]\n\n', delta('b')))).toEqual(['a']);
  });

  it('skips malformed lines and events without text', async () => {
    const body = bodyOf(
      'data: not json\n\n',
      'data: {"type":"message_start"}\n\n',
      'data: {"type":"content_block_delta","delta":{"type":"input_json_delta"}}\n\n',
      ': keep-alive\n\n',
      delta('ok'),
    );
    expect(await collect(body)).toEqual(['ok']);
  });

  it('handles a last event without a trailing newline', async () => {
    const line = delta('tail').trimEnd();
    expect(await collect(bodyOf(line))).toEqual(['tail']);
  });

  it('rejects when the stream errors', async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.error(new Error('network down'));
      },
    });
    await expect(collect(body)).rejects.toThrow('network down');
  });
});
