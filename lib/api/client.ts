export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5277';

export class ApiError extends Error {
  constructor(public status: number, public body: unknown, message?: string) {
    super(message ?? `API error ${status}`);
    this.name = 'ApiError';
  }
}

type TokenGetter = () => Promise<string | null>;
let tokenGetter: TokenGetter = async () => null;
export function setTokenGetter(fn: TokenGetter): void {
  tokenGetter = fn;
}

interface ApiFetchOpts {
  auth?: boolean;
}

function extractMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    if (typeof b.error === 'string') return b.error;
    if (typeof b.message === 'string') return b.message;
    if (typeof b.title === 'string') return b.title;
  }
  return `请求失败 (${status})`;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, opts: ApiFetchOpts = {}): Promise<T> {
  const { auth = true } = opts;
  const headers = new Headers(init.headers);
  if (auth) {
    const token = await tokenGetter();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      body = await res.text().catch(() => null);
    }
    throw new ApiError(res.status, body, extractMessage(body, res.status));
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
