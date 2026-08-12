import type { SubmissionStatus } from '@/lib/api/types';
import { cn } from '@/lib/utils';

/** 非终态状态 → 中文标签 + 配色（站点调色板，无橙色）。 */
const INFLIGHT: Partial<Record<SubmissionStatus, { label: string; cls: string }>> = {
  Pending: { label: '排队中', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  Compiling: { label: '编译中', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  Executing: { label: '运行中', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  Testing: { label: '测试中', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  Cancelled: { label: '已取消', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  UnderReview: { label: '审核中', cls: 'bg-muted-foreground/15 text-muted-foreground' },
  Timeout: { label: '超时', cls: 'bg-warning/15 text-warning' },
  PartialPass: { label: '部分通过', cls: 'bg-warning/15 text-warning' },
};

/**
 * 提交状态徽章。终态（Completed/Failed/Rejected/SystemError）以 isSuccessful 二分：
 * 成功 → 通过（绿）；失败 → 未通过（红）。其余走 INFLIGHT 映射。
 */
export function StatusBadge({
  status,
  isSuccessful,
}: {
  status: SubmissionStatus;
  isSuccessful: boolean;
}) {
  let label: string;
  let cls: string;

  if (status === 'Completed' && isSuccessful) {
    label = '通过';
    cls = 'bg-primary/15 text-primary';
  } else if (
    status === 'Completed' ||
    status === 'Failed' ||
    status === 'Rejected' ||
    status === 'SystemError'
  ) {
    label = status === 'SystemError' ? '系统错误' : '未通过';
    cls = 'bg-danger/15 text-danger';
  } else {
    const c = INFLIGHT[status];
    label = c?.label ?? status;
    cls = c?.cls ?? 'bg-muted-foreground/15 text-muted-foreground';
  }

  return (
    <span className={cn('shrink-0 rounded px-2 py-0.5 text-xs font-medium', cls)}>{label}</span>
  );
}
