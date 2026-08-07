import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ensureUserExists } from './auth';

beforeEach(() => vi.restoreAllMocks());

describe('ensureUserExists', () => {
  it('POSTs user.created webhook with email', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
    await ensureUserExists({ id: 'user_123', username: 'alice', primaryEmailAddress: 'alice@example.com' });
    const [url, init] = spy.mock.calls[0];
    expect(String(url)).toContain('/api/auth/webhook/clerk');
    const body = JSON.parse((init as RequestInit).body as string);
    expect(body).toEqual({
      type: 'user.created',
      data: { id: 'user_123', username: 'alice', emailAddresses: [{ emailAddress: 'alice@example.com' }] },
    });
    // must NOT send Authorization (webhook is open)
    expect(((init as RequestInit).headers as Headers).get('Authorization')).toBeNull();
  });

  it('handles missing email', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
    await ensureUserExists({ id: 'user_123', username: 'bob' });
    const body = JSON.parse((spy.mock.calls[0][1] as RequestInit).body as string);
    expect(body.data.emailAddresses).toEqual([]);
  });
});
