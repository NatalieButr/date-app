import { describe, it, expect } from 'vitest';
import {
  ProfileSuggestionFieldSchema,
  ProfileSuggestionItemSchema,
  ProfileSuggestionSchema,
  ProfileCoachEventSchema,
  ApplyCoachSuggestionSchema,
} from '../model/schemas';

describe('ProfileSuggestionFieldSchema', () => {
  it('accepts valid fields', () => {
    expect(ProfileSuggestionFieldSchema.parse('bio')).toBe('bio');
    expect(ProfileSuggestionFieldSchema.parse('interests')).toBe('interests');
    expect(ProfileSuggestionFieldSchema.parse('seeking')).toBe('seeking');
    expect(ProfileSuggestionFieldSchema.parse('red_flags')).toBe('red_flags');
  });

  it('rejects unknown fields', () => {
    expect(() => ProfileSuggestionFieldSchema.parse('name')).toThrow();
    expect(() => ProfileSuggestionFieldSchema.parse('')).toThrow();
  });
});

describe('ProfileSuggestionItemSchema', () => {
  const valid = {
    field: 'bio' as const,
    current: 'Old bio',
    suggested: 'New bio',
    reason: 'More specific',
  };

  it('accepts valid item', () => {
    expect(() => ProfileSuggestionItemSchema.parse(valid)).not.toThrow();
  });

  it('rejects reason over 200 chars', () => {
    expect(() =>
      ProfileSuggestionItemSchema.parse({ ...valid, reason: 'x'.repeat(201) }),
    ).toThrow();
  });

  it('rejects missing fields', () => {
    expect(() => ProfileSuggestionItemSchema.parse({ ...valid, suggested: undefined })).toThrow();
  });
});

describe('ProfileSuggestionSchema', () => {
  const item = { field: 'bio' as const, current: 'old', suggested: 'new', reason: 'better' };

  it('accepts 1–5 items', () => {
    expect(() => ProfileSuggestionSchema.parse({ suggestions: [item] })).not.toThrow();
    expect(() => ProfileSuggestionSchema.parse({ suggestions: Array(5).fill(item) })).not.toThrow();
  });

  it('rejects empty suggestions', () => {
    expect(() => ProfileSuggestionSchema.parse({ suggestions: [] })).toThrow();
  });

  it('rejects more than 5 items', () => {
    expect(() => ProfileSuggestionSchema.parse({ suggestions: Array(6).fill(item) })).toThrow();
  });
});

describe('ProfileCoachEventSchema', () => {
  it('parses step event', () => {
    const result = ProfileCoachEventSchema.parse({
      type: 'step',
      subagent: 'loader',
      label: 'Loading…',
    });
    expect(result.type).toBe('step');
  });

  it('parses final event', () => {
    const result = ProfileCoachEventSchema.parse({
      type: 'final',
      suggestions: [{ field: 'bio', current: 'old', suggested: 'new', reason: 'better' }],
    });
    expect(result.type).toBe('final');
  });

  it('parses error event', () => {
    const result = ProfileCoachEventSchema.parse({ type: 'error', message: 'oops' });
    expect(result.type).toBe('error');
  });

  it('rejects unknown event type', () => {
    expect(() => ProfileCoachEventSchema.parse({ type: 'unknown' })).toThrow();
  });
});

describe('ApplyCoachSuggestionSchema', () => {
  it('accepts string value', () => {
    expect(() =>
      ApplyCoachSuggestionSchema.parse({ field: 'bio', value: 'New bio text' }),
    ).not.toThrow();
  });

  it('accepts array value', () => {
    expect(() =>
      ApplyCoachSuggestionSchema.parse({ field: 'interests', value: ['hiking', 'reading'] }),
    ).not.toThrow();
  });

  it('rejects invalid field', () => {
    expect(() => ApplyCoachSuggestionSchema.parse({ field: 'name', value: 'Alice' })).toThrow();
  });
});
