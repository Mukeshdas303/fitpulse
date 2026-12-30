export const clamp = (n: number): number => Math.round(Math.min(100, Math.max(0, n)));

/** 7-9 hours = 100. Lose 20 points for each hour outside that range. */
export function sleepDurationScore(hours: number): number {
  const gap = Math.max(7 - hours, hours - 9, 0);
  return clamp(100 - gap * 20);
}
