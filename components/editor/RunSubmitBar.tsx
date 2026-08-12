'use client';

import { Lightbulb, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  /** 打开 reveal 确认框。 */
  onReveal: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  isRevealing: boolean;
  isSolved: boolean;
  disabled: boolean; // 未登录 / 题目未就绪
  /** 当前用户全局剩余 reveal 次数；undefined 表示当前用户仍在加载。 */
  revealsRemaining: number | undefined;
}

export function RunSubmitBar({
  onRun,
  onSubmit,
  onReset,
  onReveal,
  isRunning,
  isSubmitting,
  isRevealing,
  isSolved,
  disabled,
  revealsRemaining,
}: Props) {
  const revealsLoaded = typeof revealsRemaining === 'number';
  const revealsLeft = revealsLoaded ? (revealsRemaining as number) : 0;
  const revealDisabled =
    disabled || !revealsLoaded || revealsLeft <= 0 || isRevealing || isRunning || isSubmitting;

  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-t border-border bg-card px-3">
      <Button
        variant="outline"
        size="sm"
        onClick={onReveal}
        disabled={revealDisabled}
        title={revealsLeft <= 0 ? 'Reveal 次数已用完' : '查看参考答案（消耗 1 次 reveal）'}
      >
        <Lightbulb className="size-4 text-warning" />
        {isRevealing ? '揭晓中…' : 'Reveal solution'}
      </Button>
      <span className={`text-xs ${revealsLeft <= 0 ? 'text-danger' : 'text-muted-foreground'}`}>
        {revealsLoaded ? (revealsLeft > 0 ? `${revealsLeft} reveals left` : 'No reveals left') : ''}
      </span>

      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        disabled={disabled || isRunning || isSubmitting}
      >
        <RotateCcw className="size-4" />
        重置
      </Button>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRun}
          disabled={disabled || isRunning || isSubmitting}
        >
          {isRunning ? '运行中…' : '运行'}
        </Button>
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={disabled || isSubmitting || isRunning || isSolved}
        >
          {isSolved ? '已通过' : isSubmitting ? '提交中…' : '提交'}
        </Button>
      </div>

      {isSolved && <span className="text-xs text-success">本题已通过，无法重复提交</span>}
    </div>
  );
}
