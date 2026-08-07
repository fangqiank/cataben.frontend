export function formatMemoryKb(kb: number): string {
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatMemoryBytes(bytes: number): string {
  return formatMemoryKb(bytes / 1024);
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatScore(pct: number): string {
  return `${pct.toFixed(2).replace(/\.00$/, '')}%`;
}
