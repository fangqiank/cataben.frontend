'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitChallenge } from '@/lib/api/submission';
import { queryKeys } from '@/lib/queryClient';

export function useSubmitChallenge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ challengeId, code }: { challengeId: string; code: string }) =>
      submitChallenge(challengeId, code),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.challenges });
      qc.invalidateQueries({ queryKey: queryKeys.currentUser });
    },
  });
}
