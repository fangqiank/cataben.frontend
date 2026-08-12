'use client';

import Link from 'next/link';
import { Crown, Trophy } from 'lucide-react';
import { useLeaderboard } from '@/lib/hooks/useDashboard';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function initials(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export function LeaderboardCard() {
  const { data: me } = useCurrentUser();
  const { data, isLoading, isError } = useLeaderboard(5);
  const youInList = !!(me && data?.some((e) => e.id === me.id));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="size-4 text-warning" /> 排行榜
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-8 w-full" />)}
          </div>
        ) : isError || !data || data.length === 0 ? (
          <p className="text-sm text-danger">排行榜加载失败。</p>
        ) : (
          <>
            <ol className="space-y-1">
              {data.map((e) => {
                const isMe = !!me && e.id === me.id;
                return (
                  <li
                    key={e.id}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-2 py-1.5 text-sm',
                      isMe && 'bg-primary/10',
                    )}
                  >
                    <span className="flex w-5 justify-center font-semibold tabular-nums text-muted-foreground">
                      {e.rank === 1 ? <Crown className="size-4 text-warning" /> : e.rank}
                    </span>
                    <Avatar size="sm">
                      {e.avatarUrl ? <AvatarImage src={e.avatarUrl} alt={e.name} /> : null}
                      <AvatarFallback>{initials(e.name)}</AvatarFallback>
                    </Avatar>
                    <span className={cn('min-w-0 flex-1 truncate', isMe ? 'font-medium text-primary' : 'text-foreground')}>
                      {e.name}{isMe && '（你）'}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">{e.xp.toLocaleString()} XP</span>
                  </li>
                );
              })}
            </ol>
            {!youInList && <p className="mt-2 text-xs text-muted-foreground">未进入前 {data.length} 名。</p>}
            {/* /leaderboard 尚未建（占位）—— TODO: 待排行榜页落地 */}
            <div className="mt-auto pt-3">
              <Link href="/leaderboard" className="text-xs font-medium text-primary hover:underline">
                完整榜单 →
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
