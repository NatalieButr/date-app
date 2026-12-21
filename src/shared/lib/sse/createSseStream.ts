import 'server-only';

export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
};

/**
 * Server side of our `step | final | error` protocol: runs `run`, frames every `send(event)` as
 * `data: <json>\n\n`, turns an uncaught error into one event built by `onError`, and always
 * closes the stream. Respond with `new Response(createSseStream(...), { headers: SSE_HEADERS })`.
 */
export function createSseStream<E>(
  run: (send: (event: E) => void) => Promise<void>,
  onError: (err: unknown) => E,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: E) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        await run(send);
      } catch (err) {
        send(onError(err));
      } finally {
        controller.close();
      }
    },
  });
}
