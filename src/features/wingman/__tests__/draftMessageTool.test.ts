import { beforeEach, describe, expect, it, vi } from 'vitest';

const { complete, getProfile, getPublicProfile } = vi.hoisted(() => ({
  complete: vi.fn(),
  getProfile: vi.fn(),
  getPublicProfile: vi.fn(),
}));

vi.mock('@/shared/ai', () => ({ complete }));
vi.mock('@/entities/profile/server', () => ({ getProfile, getPublicProfile }));

import { draftMessageTool } from '../server/tools/draftMessage';

const VIEWER = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22';
const TARGET = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

describe('draft_message tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    complete.mockResolvedValue({ content: [{ type: 'text', text: ' Hello! ' }] });
    getProfile.mockResolvedValue({ bio: 'my bio' });
  });

  it('reads the target through getPublicProfile and the sender through getProfile', async () => {
    getPublicProfile.mockResolvedValue({ name: 'Alice', bio: 'her bio', interests: ['art'] });
    await draftMessageTool(VIEWER, { target_id: TARGET, intent: 'say hi' });
    expect(getPublicProfile).toHaveBeenCalledWith(TARGET);
    expect(getProfile).toHaveBeenCalledTimes(1);
    expect(getProfile).toHaveBeenCalledWith(VIEWER);
  });

  it('puts no target data into the prompt when the target is not public', async () => {
    getPublicProfile.mockResolvedValue(null);
    await draftMessageTool(VIEWER, { target_id: TARGET, intent: 'say hi' });
    const call = complete.mock.calls[0]?.[0] as { messages: { content: string }[] };
    const prompt = call.messages[0]?.content ?? '';
    expect(prompt).toContain('<recipient_name>this person</recipient_name>');
    expect(prompt).toContain('<recipient_bio></recipient_bio>');
  });
});
