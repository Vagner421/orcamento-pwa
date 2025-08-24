import { Candle } from '../feed/DataFeedAdapter';

export type PatternResult = { name: string; direction: 'bullish' | 'bearish' } | null;

export function detectEngulfing(candles: Candle[]): PatternResult {
  if (candles.length < 2) return null;
  const [prev, curr] = candles.slice(-2);
  const prevBull = prev.c > prev.o;
  const currBull = curr.c > curr.o;
  if (prevBull && !currBull && curr.o > prev.c && curr.c < prev.o) {
    return { name: 'Bearish Engulfing', direction: 'bearish' };
  }
  if (!prevBull && currBull && curr.o < prev.c && curr.c > prev.o) {
    return { name: 'Bullish Engulfing', direction: 'bullish' };
  }
  return null;
}

export function detectPinBar(candles: Candle[], ratio = 2): PatternResult {
  const curr = candles[candles.length - 1];
  const body = Math.abs(curr.c - curr.o);
  const upper = curr.h - Math.max(curr.c, curr.o);
  const lower = Math.min(curr.c, curr.o) - curr.l;
  if (upper / body >= ratio && lower <= body * 0.5) {
    return { name: 'Bearish Pin Bar', direction: 'bearish' };
  }
  if (lower / body >= ratio && upper <= body * 0.5) {
    return { name: 'Bullish Pin Bar', direction: 'bullish' };
  }
  return null;
}

export function detectInsideBar(candles: Candle[]): PatternResult {
  if (candles.length < 2) return null;
  const [prev, curr] = candles.slice(-2);
  if (curr.h < prev.h && curr.l > prev.l) {
    const direction = curr.c > curr.o ? 'bullish' : 'bearish';
    return { name: 'Inside Bar', direction };
  }
  return null;
}

export function detectThreeSoldiersCrows(candles: Candle[]): PatternResult {
  if (candles.length < 3) return null;
  const last3 = candles.slice(-3);
  const allBull = last3.every((c) => c.c > c.o);
  const allBear = last3.every((c) => c.c < c.o);
  if (allBull && last3.every((c, i) => i === 0 || c.c > last3[i - 1].c)) {
    return { name: 'Three White Soldiers', direction: 'bullish' };
  }
  if (allBear && last3.every((c, i) => i === 0 || c.c < last3[i - 1].c)) {
    return { name: 'Three Black Crows', direction: 'bearish' };
  }
  return null;
}

export function detectMorningEveningStar(candles: Candle[]): PatternResult {
  if (candles.length < 3) return null;
  const [c1, c2, c3] = candles.slice(-3);
  const bullish = c1.c < c1.o && Math.abs(c2.c - c2.o) < (c1.o - c1.c) * 0.5 && c3.c > c3.o && c3.c > (c1.o + c1.c) / 2;
  const bearish = c1.c > c1.o && Math.abs(c2.c - c2.o) < (c1.c - c1.o) * 0.5 && c3.c < c3.o && c3.c < (c1.o + c1.c) / 2;
  if (bullish) return { name: 'Morning Star', direction: 'bullish' };
  if (bearish) return { name: 'Evening Star', direction: 'bearish' };
  return null;
}
