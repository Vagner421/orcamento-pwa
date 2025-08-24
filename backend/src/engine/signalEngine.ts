import { Candle, DataFeedAdapter, Timeframe } from '../feed/DataFeedAdapter';
import { ema, rsi, stochastic, atr, bollinger, superTrend } from './indicators';
import {
  detectEngulfing,
  detectPinBar,
  detectInsideBar,
  detectThreeSoldiersCrows,
  detectMorningEveningStar,
  PatternResult,
} from './patterns';
import { isConsolidating, atrBelowMedian, wickAnomaly, spikeFilter } from './filters';
import { scoreSignal } from './score';
import { SCORE_MIN } from '../config';
import { EventEmitter } from 'events';

export interface Signal {
  pair: string;
  timeframe: Timeframe;
  setup: string;
  direction: 'CALL' | 'PUT';
  expiryInCandles: number;
  score: number;
  at: number;
  rationale: Record<string, string>;
}

interface Buffer {
  candles: Candle[];
}

export class SignalEngine extends EventEmitter {
  private buffers = new Map<string, Buffer>();

  constructor(private adapter: DataFeedAdapter) {
    super();
  }

  start(pairs: string[], timeframes: Timeframe[]): void {
    pairs.forEach((pair) =>
      timeframes.forEach((tf) =>
        this.adapter.subscribe(pair, tf, (c) => this.onCandle(pair, tf, c))
      )
    );
  }

  stop(pairs: string[], timeframes: Timeframe[]): void {
    pairs.forEach((pair) => timeframes.forEach((tf) => this.adapter.unsubscribe(pair, tf)));
  }

  private bufferKey(pair: string, timeframe: Timeframe): string {
    return `${pair}-${timeframe}`;
  }

  private onCandle(pair: string, timeframe: Timeframe, candle: Candle): void {
    const key = this.bufferKey(pair, timeframe);
    const buf = this.buffers.get(key) || { candles: [] };
    buf.candles.push(candle);
    if (buf.candles.length > 500) buf.candles.shift();
    this.buffers.set(key, buf);
    this.evaluate(pair, timeframe, buf.candles);
  }

  private evaluate(pair: string, timeframe: Timeframe, candles: Candle[]): void {
    const pattern =
      detectEngulfing(candles) ||
      detectPinBar(candles) ||
      detectInsideBar(candles) ||
      detectThreeSoldiersCrows(candles) ||
      detectMorningEveningStar(candles);

    if (!pattern) return;

    const closes = candles.map((c) => c.c);
    const highs = candles.map((c) => c.h);
    const lows = candles.map((c) => c.l);

    let confluences = 0;
    let rationale: Record<string, string> = { pattern: pattern.name };

    const ema20 = ema(closes, 20);
    const ema50 = ema(closes, 50);
    if (ema20 && ema50 && ((pattern.direction === 'bullish' && ema20 > ema50) || (pattern.direction === 'bearish' && ema20 < ema50))) {
      confluences++;
      rationale.ema = 'EMA20/50 alinhadas';
    }

    const rsiVal = rsi(closes, 14);
    if (rsiVal) {
      if (pattern.direction === 'bullish' && rsiVal > 50) {
        confluences++;
        rationale.rsi = 'RSI > 50';
      } else if (pattern.direction === 'bearish' && rsiVal < 50) {
        confluences++;
        rationale.rsi = 'RSI < 50';
      }
    }

    const stoch = stochastic(highs, lows, closes, 14, 3);
    if (stoch) {
      if (pattern.direction === 'bullish' && stoch.k < 20 && stoch.k > stoch.d) {
        confluences++;
        rationale.stoch = 'Estocástico OB';
      } else if (pattern.direction === 'bearish' && stoch.k > 80 && stoch.k < stoch.d) {
        confluences++;
        rationale.stoch = 'Estocástico OS';
      }
    }

    const atrVal = atr(candles, 14);
    if (atrVal) {
      rationale.atr = atrVal.toFixed(5);
    }

    const superT = superTrend(candles, 10, 3);
    if (superT && ((pattern.direction === 'bullish' && superT.trend === 'up') || (pattern.direction === 'bearish' && superT.trend === 'down'))) {
      confluences++;
      rationale.superTrend = `ST ${superT.trend}`;
    }

    let penalties = 0;
    if (isConsolidating(candles, 10, 0.2)) {
      penalties++;
      rationale.consolidation = 'Consolidação';
    }
    if (atrBelowMedian(candles, 14)) {
      penalties++;
      rationale.atrLow = 'ATR baixo';
    }
    if (wickAnomaly(candles)) {
      penalties++;
      rationale.wicks = 'Pavio anômalo';
    }
    if (spikeFilter(candles, 3)) {
      penalties++;
      rationale.spike = 'Spike';
    }

    const score = scoreSignal({ pattern, confluences, penalties });
    if (score < SCORE_MIN) return;

    const signal: Signal = {
      pair,
      timeframe,
      setup: pattern.name,
      direction: pattern.direction === 'bullish' ? 'CALL' : 'PUT',
      expiryInCandles: timeframe === 'M1' ? 2 : 1,
      score,
      at: Date.now(),
      rationale,
    };

    this.emit('signal', signal);
  }
}
