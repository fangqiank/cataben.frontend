import Link from 'next/link';
import { createElement, useId } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  GraduationCap,
  Landmark,
  Lock,
  Puzzle,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PathBadge } from '@/lib/hooks/useAchievements';

/** 后端用 emoji 存路径图标；徽章中心用 lucide 线条图标，按 emoji 映射，兜底 Award。 */
const PATH_ICON_MAP: Record<string, LucideIcon> = {
  '🗺️': Compass,
  '🧩': Puzzle,
  '⚡': Zap,
  '🔧': Wrench,
  '🔒': Lock,
  '🏛️': Landmark,
  '📖': BookOpen,
  '🎓': GraduationCap,
};

function pathIcon(icon?: string | null): LucideIcon {
  return (icon && PATH_ICON_MAP[icon]) || Award;
}

/** 徽章配色：未获得=石板灰单色（照 028 locked），已获得=品牌绿+金。 */
interface Palette {
  ribbonLeftFill: string;
  ribbonRightFill: string;
  ribbonStroke: string;
  ribbonStrokeOpacity: number;
  shieldGradFrom: string;
  shieldGradTo: string;
  shieldStroke: string;
  shieldStrokeOpacity: number;
  shineColor: string;
  innerShieldStroke: string;
  innerShieldStrokeOpacity: number;
  centerFill: string;
  centerFillOpacity: number;
  centerStroke: string;
  centerStrokeOpacity: number;
  iconColor: string;
  waveStroke: string;
  waveStrokeOpacity: number;
  shadowColor: string;
  shadowOpacity: number;
}

const LOCKED: Palette = {
  ribbonLeftFill: '#0f172a',
  ribbonRightFill: '#334155',
  ribbonStroke: '#94a3b8',
  ribbonStrokeOpacity: 0.2,
  shieldGradFrom: '#334155',
  shieldGradTo: '#0f172a',
  shieldStroke: '#94a3b8',
  shieldStrokeOpacity: 0.34,
  shineColor: '#94a3b8',
  innerShieldStroke: '#ffffff',
  innerShieldStrokeOpacity: 0.08,
  centerFill: '#020617',
  centerFillOpacity: 0.38,
  centerStroke: '#94a3b8',
  centerStrokeOpacity: 0.24,
  iconColor: '#94a3b8',
  waveStroke: '#94a3b8',
  waveStrokeOpacity: 0.25,
  shadowColor: '#020617',
  shadowOpacity: 0.7,
};

const EARNED: Palette = {
  ribbonLeftFill: '#005a3c',
  ribbonRightFill: '#007a4f',
  ribbonStroke: '#34d399',
  ribbonStrokeOpacity: 0.35,
  shieldGradFrom: '#10b981',
  shieldGradTo: '#005a3c',
  shieldStroke: '#34d399',
  shieldStrokeOpacity: 0.55,
  shineColor: '#a7f3d0',
  innerShieldStroke: '#ffffff',
  innerShieldStrokeOpacity: 0.15,
  centerFill: '#022c22',
  centerFillOpacity: 0.45,
  centerStroke: '#34d399',
  centerStrokeOpacity: 0.4,
  iconColor: '#ffffff',
  waveStroke: '#34d399',
  waveStrokeOpacity: 0.4,
  shadowColor: '#003322',
  shadowOpacity: 0.55,
};

/**
 * 学习路径徽章（盾牌奖章 SVG，1:1 还原 028）：双丝带尾 + 盾体外框（渐变）+ 内层高光 +
 * 中心凹圈 + 底部波浪 + 中心线条图标 + 投影。未获得=灰单色 opacity-70，已获得=绿金满色。
 */
export function PathBadgeTile({ badge }: { badge: PathBadge }) {
  const earned = badge.isCompleted;
  const p = earned ? EARNED : LOCKED;
  const uid = useId().replace(/:/g, '');
  const gId = `badge-grad-${uid}`;
  const sId = `badge-shine-${uid}`;
  const fId = `badge-shadow-${uid}`;

  return (
    <Link
      href={`/learning-paths/${badge.id}`}
      className={cn(
        'group flex min-w-0 flex-col items-center rounded-xl border px-2.5 pb-3 pt-2 text-center transition',
        earned
          ? 'border-primary/30 bg-card hover:border-primary/50 hover:shadow-sm'
          : 'border-border bg-card opacity-70 hover:border-primary/40 hover:opacity-100',
      )}
    >
      <div className="relative h-32 w-28 max-w-full transition duration-300 group-hover:scale-[1.03]">
        <svg
          viewBox="0 0 160 184"
          className="h-32 w-28 max-w-full"
          role="img"
          aria-label={`${badge.name} 课程徽章，${earned ? '已获得' : '未获得'}`}
        >
          <defs>
            <linearGradient id={gId} x1="25" y1="15" x2="137" y2="156" gradientUnits="userSpaceOnUse">
              <stop stopColor={p.shieldGradFrom} />
              <stop offset="1" stopColor={p.shieldGradTo} />
            </linearGradient>
            <radialGradient
              id={sId}
              cx="0"
              cy="0"
              r="1"
              gradientTransform="translate(54 42) rotate(48) scale(89 77)"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor={p.shineColor} stopOpacity="0.14" />
              <stop offset="1" stopColor={p.shineColor} stopOpacity="0" />
            </radialGradient>
            <filter id={fId} x="-30%" y="-25%" width="160%" height="175%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor={p.shadowColor} floodOpacity={p.shadowOpacity} />
            </filter>
          </defs>
          <g filter={`url(#${fId})`}>
            {/* 丝带尾 */}
            <path
              d="M38 125 29 174l27-13 18 22 10-52Z"
              fill={p.ribbonLeftFill}
              stroke={p.ribbonStroke}
              strokeOpacity={p.ribbonStrokeOpacity}
              strokeWidth="2"
            />
            <path
              d="m122 125 9 49-27-13-18 22-10-52Z"
              fill={p.ribbonRightFill}
              stroke={p.ribbonStroke}
              strokeOpacity={p.ribbonStrokeOpacity}
              strokeWidth="2"
            />
            {/* 盾体外框 */}
            <path
              d="M80 5 132 25l23 49-23 49-52 20-52-20L5 74l23-49Z"
              fill={`url(#${gId})`}
              stroke={p.shieldStroke}
              strokeOpacity={p.shieldStrokeOpacity}
              strokeWidth="3"
            />
            {/* 盾体内层高光 */}
            <path
              d="M80 15 125 32l20 42-20 42-45 17-45-17-20-42 20-42Z"
              fill={`url(#${sId})`}
              stroke={p.innerShieldStroke}
              strokeOpacity={p.innerShieldStrokeOpacity}
              strokeWidth="1.5"
            />
            {/* 中心凹圈 */}
            <circle
              cx="80"
              cy="74"
              r="41"
              fill={p.centerFill}
              fillOpacity={p.centerFillOpacity}
              stroke={p.centerStroke}
              strokeOpacity={p.centerStrokeOpacity}
              strokeWidth="2"
            />
            {/* 底部波浪装饰 */}
            <path
              d="m45 113 8 4 8-4 8 4 11-5 11 5 8-4 8 4 8-4"
              fill="none"
              stroke={p.waveStroke}
              strokeOpacity={p.waveStrokeOpacity}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </svg>
        {/* 中心线条图标（叠在凹圈中心）；用 createElement 承载动态图标，避免在渲染期内创建组件 */}
        {createElement(pathIcon(badge.icon), {
          className: 'pointer-events-none absolute left-1/2 top-[40%] size-10 -translate-x-1/2 -translate-y-1/2',
          style: { color: p.iconColor },
          strokeWidth: 2.5,
          'aria-hidden': true,
        })}
      </div>

      <span
        className={cn(
          'mt-1.5 line-clamp-2 min-h-8 text-xs font-semibold leading-4',
          earned ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        {badge.name}
      </span>
      <span className={cn('mt-1 text-[10px] leading-4', earned ? 'text-primary' : 'text-muted-foreground')}>
        {earned ? '已获得' : '完成路径解锁'}
      </span>
    </Link>
  );
}
