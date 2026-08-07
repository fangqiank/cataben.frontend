import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiFetch, setTokenGetter, ApiError, API_BASE_URL } from './client';

const ok = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

beforeEach(() => {
  setTokenGetter(async () => 'TOKEN');   // default mock token for auth requests
  vi.restoreAllMocks();
});

describe('apiFetch', () => {
  it('GET returns parsed json', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({ id: '1' }));
    const data = await apiFetch<{ id: string }>('/api/x', {}, { auth: false });
    expect(data).toEqual({ id: '1' });
  });

  it('injects Authorization when auth=true', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x');
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer TOKEN');
  });

  it('omits Authorization when auth=false', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x', {}, { auth: false });
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Authorization')).toBeNull();
  });

  it('sets Content-Type for JSON body', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await apiFetch('/api/x', { method: 'POST', body: JSON.stringify({ a: 1 }) }, { auth: false });
    const init = spy.mock.calls[0][1] as RequestInit;
    expect((init.headers as Headers).get('Content-Type')).toBe('application/json');
  });

  it('throws ApiError 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(ok({}));
    await expect(apiFetch('/api/x', {}, { auth: false })).resolves.toEqual({});
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
    await expect(apiFetch('/api/x', {}, { auth: false })).rejects.toMatchObject({ status: 404 });
    try { await apiFetch('/api/x', {}, { auth: false }); } catch (e) { expect(e).toBeInstanceOf(ApiError); }
  });

  it('extracts message from {error} body', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'Challenge already solved' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
    );
    await expect(apiFetch('/api/x', {}, { auth: false })).rejects.toMatchObject({ status: 400, message: 'Challenge already solved' });
  });

  it('uses base url', () => {
    expect(API_BASE_URL).toBe('http://localhost:5277');
  });
});
