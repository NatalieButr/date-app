import { describe, expect, it, vi } from 'vitest';

import { runChatTurn } from '../model/runChatTurn';
import type { ChatMessage } from '../model/schemas';

const HISTORY: ChatMessage[] = [{ role: 'assistant', content: 'Hi! What do you do for fun?' }];

describe('runChatTurn', () => {
  it('adds the user message, then grows the assistant reply token by token', async () => {
    const onMessagesChange = vi.fn();
    const stream = vi.fn(async (_msgs, onToken: (t: string) => void) => {
      onToken('Nice');
      onToken(' one');
    });

    await runChatTurn({ messages: HISTORY, text: 'Hiking', onMessagesChange, stream });

    const user: ChatMessage = { role: 'user', content: 'Hiking' };
    expect(onMessagesChange.mock.calls.map((c) => c[0])).toEqual([
      [...HISTORY, user],
      [...HISTORY, user, { role: 'assistant', content: 'Nice' }],
      [...HISTORY, user, { role: 'assistant', content: 'Nice one' }],
      [...HISTORY, user, { role: 'assistant', content: 'Nice one' }],
    ]);
  });

  it('sends the updated history and basicInfo to the stream', async () => {
    const stream = vi.fn(async () => {});
    const basicInfo = {
      name: 'Alice',
      age: 25,
      gender: 'Female',
      looking_for: ['Men'],
      city: 'Warsaw',
    };

    await runChatTurn({
      messages: HISTORY,
      text: 'Hi',
      basicInfo,
      onMessagesChange: vi.fn(),
      stream,
    });

    expect(stream).toHaveBeenCalledWith(
      [...HISTORY, { role: 'user', content: 'Hi' }],
      expect.any(Function),
      undefined,
      basicInfo,
    );
  });

  it('keeps the user message and rejects when the stream fails', async () => {
    const onMessagesChange = vi.fn();
    const stream = vi.fn(async () => {
      throw new Error('network');
    });

    await expect(
      runChatTurn({ messages: HISTORY, text: 'Hi', onMessagesChange, stream }),
    ).rejects.toThrow('network');
    expect(onMessagesChange).toHaveBeenCalledTimes(1);
    expect(onMessagesChange).toHaveBeenCalledWith([...HISTORY, { role: 'user', content: 'Hi' }]);
  });
});
