import { cn } from '@/lib/utils';

/**
 * Cataben 品牌标识（概念 B）：绿色 squircle + 白色 </> 代码尖括号 + 中心向上箭头，
 * 寓意「编程挑战 + 持续成长」。
 *
 * 纯 inline SVG：绿底走 --primary token（style 引用，避免依赖 Tailwind fill 工具类生成），
 * 白色描边用字面量 #fff 保证稳定。className 仅控尺寸。装饰性图标——旁有文字 wordmark，故 aria-hidden。
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn('h-7 w-7 shrink-0', className)}
    >
      <rect width="32" height="32" rx="8" style={{ fill: 'var(--primary)' }} />
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* 左尖括号 < */}
        <path d="M12 11 L8 16 L12 21" />
        {/* 右尖括号 > */}
        <path d="M20 11 L24 16 L20 21" />
        {/* 中心向上箭头（取代 </> 的斜杠，寓意上升） */}
        <path d="M16 20 L16 13 M13.4 15 L16 12.3 L18.6 15" />
      </g>
    </svg>
  );
}
