'use client';

interface Props {
  onRun: () => void;
  onSubmit: () => void;
  isRunning: boolean;
  isSubmitting: boolean;
  isSolved: boolean;
  disabled: boolean; // not signed in etc.
}

export function RunSubmitBar({ onRun, onSubmit, isRunning, isSubmitting, isSolved, disabled }: Props) {
  return (
    <div className="flex items-center gap-2 px-3 h-11 border-t border-border bg-surface">
      <button
        onClick={onRun}
        disabled={disabled || isRunning || isSubmitting}
        className="px-3 py-1.5 text-sm rounded border border-border hover:bg-canvas disabled:opacity-50"
      >
        {isRunning ? '运行中…' : '运行'}
      </button>
      <button
        onClick={onSubmit}
        disabled={disabled || isSubmitting || isRunning || isSolved}
        className="px-3 py-1.5 text-sm rounded bg-brand text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {isSolved ? '已通过' : isSubmitting ? '提交中…' : '提交'}
      </button>
      {isSolved && <span className="text-xs text-success">本题已通过，无法重复提交</span>}
    </div>
  );
}
