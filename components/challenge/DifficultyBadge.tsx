import type { Difficulty } from '@/lib/api/types';

const MAP: Record<Difficulty, { label: string; cls: string }> = {
  Beginner: { label: '入门', cls: 'bg-diff-beginner/15 text-diff-beginner' },
  Easy: { label: '简单', cls: 'bg-diff-easy/15 text-diff-easy' },
  Medium: { label: '中等', cls: 'bg-diff-medium/15 text-diff-medium' },
  Hard: { label: '困难', cls: 'bg-diff-hard/15 text-diff-hard' },
  Expert: { label: '专家', cls: 'bg-diff-expert/15 text-diff-expert' },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const c = MAP[difficulty] ?? { label: difficulty, cls: 'bg-muted-foreground/15 text-muted-foreground' };
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${c.cls}`}>{c.label}</span>;
}
