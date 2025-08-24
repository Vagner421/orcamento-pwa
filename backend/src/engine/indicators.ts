import { Candle } from '../feed/DataFeedAdapter';

export function ema(values: number[], period: number): number | undefined {
  if (values.length < period) return undefined;
  const k = 2 / (period + 1);
  return values.slice(-period).reduce((prev, curr, idx) => (idx === 0 ? curr : curr * k + prev * (1 - k)), 0);
}

export function rsi(closes: number[], period: number): number | undefined {
  if (closes.length <= period) return undefined;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff; else losses -= diff;
  }
  const rs = gains / (losses || 1e-10);
  return 100 - 100 / (1 + rs);
}

export function stochastic(highs: number[], lows: number[], closes: number[], kPeriod: number, dPeriod: number): { k: number; d: number } | undefined {
  if (closes.length < kPeriod) return undefined;
  const recentHigh = Math.max(...highs.slice(-kPeriod));
  const recentLow = Math.min(...lows.slice(-kPeriod));
  const k = ((closes[closes.length - 1] - recentLow) / (recentHigh - recentLow)) * 100;
  const dValues = closes.slice(-dPeriod).map((_, idx) => {
    const sliceHigh = Math.max(...highs.slice(-kPeriod - idx, undefined));
    const sliceLow = Math.min(...lows.slice(-kPeriod - idx, undefined));
    const close = closes[closes.length - 1 - idx];
    return ((close - sliceLow) / (sliceHigh - sliceLow)) * 100;
  });
  const d = dValues.reduce((a, b) => a + b, 0) / dValues.length;
  return { k, d };
}

export function atr(candles: Candle[], period: number): number | undefined {
  if (candles.length < period + 1) return undefined;
  const trs = [] as number[];
  for (let i = candles.length - period; i < candles.length; i++) {
    const current = candles[i];
    const prev = candles[i - 1];
    const tr = Math.max(current.h - current.l, Math.abs(current.h - prev.c), Math.abs(current.l - prev.c));
    trs.push(tr);
  }
  return trs.reduce((a, b) => a + b, 0) / trs.length;
}

export function bollinger(closes: number[], period: number, mult: number): { upper: number; middle: number; lower: number } | undefined {
  if (closes.length < period) return undefined;
  const slice = closes.slice(-period);
  const mean = slice.reduce((a, b) => a + b, 0) / period;
  const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period;
  const std = Math.sqrt(variance);
  return { upper: mean + mult * std, middle: mean, lower: mean - mult * std };
}

export function superTrend(candles: Candle[], period: number, multiplier: number): { trend: 'up' | 'down'; value: number } | undefined {
  if (candles.length < period) return undefined;
  const atrValue = atr(candles, period);
  if (!atrValue) return undefined;
  const middle = (candles[candles.length - 1].h + candles[candles.length - 1].l) / 2;
  const up = middle - multiplier * atrValue;
  const down = middle + multiplier * atrValue;
  const prev = superTrend.cache || { trend: 'down', value: down };
  let trend: 'up' | 'down';
  let value: number;
  if (prev.trend === 'down') {
    trend = candles[candles.length - 1].c > prev.value ? 'up' : 'down';
    value = trend === 'up' ? up : Math.min(down, prev.value);
  } else {
    trend = candles[candles.length - 1].c < prev.value ? 'down' : 'up';
    value = trend === 'down' ? down : Math.max(up, prev.value);
  }
  superTrend.cache = { trend, value };
  return { trend, value };
}
superTrend.cache = { trend: 'down', value: 0 } as { trend: 'up' | 'down'; value: number };
