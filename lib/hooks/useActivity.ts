'use client';

import { useQuery } from '@tanstack/react-query';
import { getSubmissionHistory } from '@/lib/api/submission';
import { queryKeys } from '@/lib/queryClient';

/** 当前用户提交历史（默认近 200 条）。/activity 页据此派生「最近提交」与「已解题目」。 */
export function useSubmissionHistory(page = 1, pageSize = 200) {
  return useQuery({
    queryKey: queryKeys.submissionHistory(page, pageSize),
    queryFn: () => getSubmissionHistory(page, pageSize),
  });
}
