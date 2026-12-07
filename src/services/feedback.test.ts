import { describe, it, expect, vi, beforeEach } from 'vitest';

const insert = vi.fn();
const getSupabase = vi.fn();
vi.mock('../lib/supabase', () => ({ getSupabase: () => getSupabase() }));

import { submitFeedback } from './feedback';

const ctx = { trigger: 'paywall_close' };

beforeEach(() => {
  insert.mockReset();
  getSupabase.mockReset();
  getSupabase.mockResolvedValue({ from: () => ({ insert }) });
});

describe('submitFeedback', () => {
  it('is ok on success and sends only client-owned columns', async () => {
    insert.mockResolvedValue({ error: null });
    expect(await submitFeedback({ kind: 'why_not', dismissed: false, reason: 'other', context: ctx })).toBe('ok');
    const row = insert.mock.calls[0][0];
    expect(Object.keys(row).sort()).toEqual(['context', 'dismissed', 'kind', 'message', 'rating', 'reason']);
  });

  it('treats a duplicate (23505) as ok', async () => {
    insert.mockResolvedValue({ error: { code: '23505' } });
    expect(await submitFeedback({ kind: 'in_use', dismissed: false, rating: 4, context: ctx })).toBe('ok');
  });

  it('returns error for other failures, a missing client or a throw', async () => {
    insert.mockResolvedValue({ error: { code: '42501' } });
    expect(await submitFeedback({ kind: 'in_use', dismissed: true, context: ctx })).toBe('error');
    getSupabase.mockResolvedValue(null);
    expect(await submitFeedback({ kind: 'in_use', dismissed: true, context: ctx })).toBe('error');
    getSupabase.mockRejectedValue(new Error('boom'));
    expect(await submitFeedback({ kind: 'in_use', dismissed: true, context: ctx })).toBe('error');
  });

  it('trims, caps at 1000 and turns an empty message into null', async () => {
    insert.mockResolvedValue({ error: null });
    await submitFeedback({ kind: 'pre_expiry', dismissed: false, message: '   ', context: ctx });
    expect(insert.mock.calls[0][0].message).toBeNull();
    await submitFeedback({ kind: 'pre_expiry', dismissed: false, message: `  ${'a'.repeat(1500)}  `, context: ctx });
    expect(insert.mock.calls[1][0].message).toHaveLength(1000);
  });

  it('sends a dismissal without content', async () => {
    insert.mockResolvedValue({ error: null });
    await submitFeedback({ kind: 'why_not', dismissed: true, reason: 'other', rating: 3, message: 'x', context: ctx });
    expect(insert.mock.calls[0][0]).toMatchObject({ dismissed: true, reason: null, rating: null, message: null });
  });
});
