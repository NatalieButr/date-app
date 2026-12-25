import { describe, expect, it, vi } from 'vitest';

import { analyzeAnswers } from '../model/analyzeAnswers';
import type { BasicInfo, BioOptions, ChatMessage, ProfileExtract } from '../model/schemas';

vi.mock('../api/onboardingClient', () => ({
  extractProfile: vi.fn(),
  generateBio: vi.fn(),
}));

const messages: ChatMessage[] = [{ role: 'user', content: 'I like hiking' }];
const basicInfo: BasicInfo = {
  name: 'Alice',
  age: 28,
  gender: 'Female',
  looking_for: ['Men'],
  city: 'Warsaw',
};
const extracted: ProfileExtract = {
  interests: ['hiking', 'books', 'coffee'],
  values: ['honesty', 'kindness'],
  seeking: 'Someone curious',
  red_flags: [],
  summary: 'Curious hiker.',
};
const bioOptions: BioOptions = {
  options: [
    { tone: 'Playful', text: 'A' },
    { tone: 'Warm', text: 'B' },
    { tone: 'Direct', text: 'C' },
  ],
};

describe('analyzeAnswers', () => {
  it('reports the extract, then the bio options, passing the chat and basic info to both', async () => {
    const order: string[] = [];
    const extract = vi.fn().mockResolvedValue(extracted);
    const bio = vi.fn().mockResolvedValue(bioOptions);

    await analyzeAnswers({
      messages,
      basicInfo,
      onExtracted: (e) => order.push(`extracted:${e.seeking}`),
      onBioOptions: (b) => order.push(`bio:${b.options.length}`),
      extract,
      bio,
    });

    expect(order).toEqual(['extracted:Someone curious', 'bio:3']);
    expect(extract).toHaveBeenCalledWith(messages, basicInfo);
    expect(bio).toHaveBeenCalledWith(messages, basicInfo);
  });

  it('rejects without generating a bio when the extract fails', async () => {
    const bio = vi.fn();
    const onExtracted = vi.fn();

    await expect(
      analyzeAnswers({
        messages,
        onExtracted,
        onBioOptions: vi.fn(),
        extract: vi.fn().mockRejectedValue(new Error('Extract failed')),
        bio,
      }),
    ).rejects.toThrow('Extract failed');

    expect(onExtracted).not.toHaveBeenCalled();
    expect(bio).not.toHaveBeenCalled();
  });

  it('keeps the already reported extract when the bio generation fails', async () => {
    const onExtracted = vi.fn();
    const onBioOptions = vi.fn();

    await expect(
      analyzeAnswers({
        messages,
        onExtracted,
        onBioOptions,
        extract: vi.fn().mockResolvedValue(extracted),
        bio: vi.fn().mockRejectedValue(new Error('Bio generation failed')),
      }),
    ).rejects.toThrow('Bio generation failed');

    expect(onExtracted).toHaveBeenCalledWith(extracted);
    expect(onBioOptions).not.toHaveBeenCalled();
  });
});
