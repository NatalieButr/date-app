'use client';

import { useState } from 'react';

import { runChatTurn } from './runChatTurn';
import type { BasicInfo, ChatMessage } from './schemas';

interface UseOnboardingChatOptions {
  messages: ChatMessage[];
  onMessagesChange: (msgs: ChatMessage[]) => void;
  basicInfo?: BasicInfo;
  disabled?: boolean;
}

export function useOnboardingChat({
  messages,
  onMessagesChange,
  basicInfo,
  disabled,
}: UseOnboardingChatOptions) {
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage() {
    const text = input.trim();
    if (!text || streaming || disabled) return;

    setInput('');
    setError(null);
    setStreaming(true);
    try {
      await runChatTurn({ messages, text, basicInfo, onMessagesChange });
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  return { input, setInput, streaming, error, sendMessage, handleKeyDown };
}
