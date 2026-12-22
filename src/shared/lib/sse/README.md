# shared/lib/sse

Our `step | final | error` Server-Sent Events protocol, both ends:

- client: `useSseStream`, `splitSseBuffer` — consume an endpoint and expose steps/final/error;
- server: `createSseStream`, `SSE_HEADERS` — frame events (`data: <json>\n\n`), turn an uncaught error into one `error` event and always close the stream.
