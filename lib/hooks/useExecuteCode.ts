'use client';
import { useMutation } from '@tanstack/react-query';
import { executeCode } from '@/lib/api/code';

export function useExecuteCode() {
  return useMutation({ mutationFn: executeCode });
}
