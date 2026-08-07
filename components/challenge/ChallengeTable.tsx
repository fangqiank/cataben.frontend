import Link from 'next/link';
import type { ChallengeDto } from '@/lib/api/types';
import { DifficultyBadge } from './DifficultyBadge';

export function ChallengeTable({ challenges }: { challenges: ChallengeDto[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-muted border-b border-border">
          <th className="py-2 px-3 w-12">状态</th>
          <th className="py-2 px-3">题目</th>
          <th className="py-2 px-3 w-28">分类</th>
          <th className="py-2 px-3 w-20">难度</th>
          <th className="py-2 px-3 w-24">通过奖励</th>
        </tr>
      </thead>
      <tbody>
        {challenges.map((c, i) => (
          <tr key={c.id} className="border-b border-border hover:bg-canvas">
            <td className="py-2 px-3 text-center">{c.isSolved ? <span className="text-success">✓</span> : <span className="text-muted">—</span>}</td>
            <td className="py-2 px-3">
              <Link href={`/problems/${c.id}`} className="text-foreground hover:text-brand">
                {i + 1}. {c.title}
              </Link>
            </td>
            <td className="py-2 px-3 text-muted">{c.category}</td>
            <td className="py-2 px-3"><DifficultyBadge difficulty={c.difficulty} /></td>
            <td className="py-2 px-3 text-muted">+{c.xpReward} XP</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
