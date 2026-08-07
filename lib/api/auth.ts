import { apiFetch } from './client';

export interface ClerkUserRef {
  id: string;
  username?: string;
  primaryEmailAddress?: string | null;
}

export async function ensureUserExists(user: ClerkUserRef): Promise<void> {
  await apiFetch(
    '/api/auth/webhook/clerk',
    {
      method: 'POST',
      body: JSON.stringify({
        type: 'user.created',
        data: {
          id: user.id,
          username: user.username ?? '',
          emailAddresses: user.primaryEmailAddress ? [{ emailAddress: user.primaryEmailAddress }] : [],
        },
      }),
    },
    { auth: false },
  );
}
