'use client';

import { streamTextDeltas } from '@/shared/lib/sse/streamTextDeltas';

import type { ChatMessage, ProfileExtract, BioOptions, BasicInfo } from '../model/schemas';

export async function extractProfile(messages: ChatMessage[], basicInfo?: BasicInfo): Promise<ProfileExtract> {
  const res = await fetch('/api/onboarding/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, basicInfo }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message ?? 'Extract failed');
  }
  return res.json() as Promise<ProfileExtract>; // server validates with ProfileExtractSchema; cast is safe
}

export async function generateBio(messages: ChatMessage[], basicInfo?: BasicInfo): Promise<BioOptions> {
  const res = await fetch('/api/onboarding/bio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, basicInfo }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message ?? 'Bio generation failed');
  }
  return res.json() as Promise<BioOptions>; // server validates with BioOptionsSchema; cast is safe
}

export async function streamChat(
  messages: ChatMessage[],
  onToken: (text: string) => void,
  signal?: AbortSignal,
  basicInfo?: BasicInfo,
): Promise<void> {
  const res = await fetch('/api/onboarding/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, basicInfo }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error('Chat stream failed');
  await streamTextDeltas(res.body, onToken);
}
