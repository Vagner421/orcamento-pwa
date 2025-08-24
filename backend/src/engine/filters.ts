import { Candle } from '../feed/DataFeedAdapter';
import { atr, bollinger } from './indicators';

export function isConsolidating(candles: Candle[], n: number, maxRangePct: number): boolean {
  if (candles.length < n) return false;
  const slice = candles.slice(-n);
  const highs = slice.map((c) => c.h);
  const lows = slice.map((c) => c.l);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const range = (max - min) / slice[slice.length - 1].c * 100;
  const bb = bollinger(slice.map((c) => c.c), n, 2);
  const width = bb ? ((bb.upper - bb.lower) / bb.middle) * 100 : 0;
  return range < maxRangePct && width < maxRangePct;
}

export function atrBelowMedian(candles: Candle[], period: number): boolean {
  const atrVal = atr(candles, period);
  if (!atrVal) return false;
  const atrs = [] as number[];
  for (let i = candles.length - period * 2; i < candles.length - period; i++) {
    const slice = candles.slice(0, i + period);
    const v = atr(slice, period);
    if (v) atrs.push(v);
  }
  const sorted = atrs.sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 0;
  return atrVal < median;
}

export function wickAnomaly(candles: Candle[]): boolean {
  if (candles.length < 3) return false;
  const last = candles.slice(-3);
  return last.every((c) => {
    const body = Math.abs(c.c - c.o);
    const upper = c.h - Math.max(c.c, c.o);
    const lower = Math.min(c.c, c.o) - c.l;
    return upper > body * 2 || lower > body * 2;
  });
}

export function spikeFilter(candles: Candle[], stdMultiplier: number): boolean {
  if (candles.length < 20) return false;
  const last = candles[candles.length - 1];
  const closes = candles.slice(0, -1).map((c) => c.c);
  const mean = closes.reduce((a, b) => a + b, 0) / closes.length;
  const variance = closes.reduce((a, b) => a + (b - mean) ** 2, 0) / closes.length;
  const std = Math.sqrt(variance);
  return Math.abs(last.c - closes[closes.length - 1]) > stdMultiplier * std;
}
