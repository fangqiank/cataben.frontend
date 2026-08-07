import { describe, it, expect } from 'vitest';
import { formatMemoryKb, formatMemoryBytes, formatTime, formatScore } from './format';

describe('format', () => {
  it('formats KB under 1MB', () => {
    expect(formatMemoryKb(1.2)).toBe('1 KB');
    expect(formatMemoryKb(512)).toBe('512 KB');
  });
  it('formats KB at/over 1MB', () => {
    expect(formatMemoryKb(1024)).toBe('1.00 MB');
    expect(formatMemoryKb(2560)).toBe('2.50 MB');
  });
  it('formats bytes by converting to KB first', () => {
    expect(formatMemoryBytes(1228)).toBe('1 KB');   // 1228/1024 ≈ 1.2 → rounds to 1 (delegates to formatMemoryKb, integer-KB policy)
    expect(formatMemoryBytes(1048576)).toBe('1.00 MB');
  });
  it('formats time', () => {
    expect(formatTime(12)).toBe('12 ms');
    expect(formatTime(1500)).toBe('1.50 s');
  });
  it('formats score percentage', () => {
    expect(formatScore(80)).toBe('80%');
    expect(formatScore(66.6667)).toBe('66.67%');
  });
});
