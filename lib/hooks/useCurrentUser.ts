'use client';

import { useQuery } from '@tanstack/react-query';
import { useUser } from '@clerk/nextjs';
import { getMe } from '@/lib/api/user';
import { ensureUserExists } from '@/lib/api/auth';
import { ApiError } from '@/lib/api/client';
import { queryKeys } from '@/lib/queryClient';

export function useCurrentUser() {
  const { user, isLoaded } = useUser();
  return useQuery({
    queryKey: queryKeys.currentUser,
    enabled: isLoaded && !!user,
    retry: false,
    queryFn: async () => {
      try {
        return await getMe();
      } catch (e) {
        // 404 = logged in via Clerk but no backend user row → provision once, then retry.
        if (e instanceof ApiError && e.status === 404 && user) {
          await ensureUserExists({
            id: user.id,
            username: user.username ?? undefined,
            primaryEmailAddress: user.primaryEmailAddress?.emailAddress ?? null,
          });
          return getMe();
        }
        throw e;
      }
    },
  });
}
