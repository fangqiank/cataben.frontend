'use client';

import Link from 'next/link';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';

export function TopNav() {
  const { isLoaded, isSignedIn } = useUser();
  const { data: me, isLoading } = useCurrentUser();
  return (
    <header className="sticky top-0 z-20 h-14 border-b border-border bg-surface flex items-center px-4 gap-6">
      <Link href="/problems" className="text-lg font-bold text-brand">Cataben</Link>
      <nav className="flex items-center gap-4 text-sm text-muted">
        <Link href="/problems" className="hover:text-foreground">题库</Link>
      </nav>
      <div className="ml-auto flex items-center gap-4 text-sm">
        {isLoaded && isSignedIn ? (
          <>
            {isLoading ? (
              <span className="text-muted">…</span>
            ) : me ? (
              <span className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded bg-brand/10 text-brand font-medium">Lv.{me.level}</span>
                <span>{me.xp} XP</span>
                <span>💎{me.gems}</span>
              </span>
            ) : null}
            <UserButton />
          </>
        ) : isLoaded && !isSignedIn ? (
          <SignInButton mode="modal">
            <button className="px-3 py-1.5 rounded bg-brand text-white hover:bg-brand-dark">登录</button>
          </SignInButton>
        ) : null}
      </div>
    </header>
  );
}
