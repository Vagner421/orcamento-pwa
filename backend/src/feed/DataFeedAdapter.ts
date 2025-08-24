export interface Candle {
  t: number; // epoch ms
  o: number;
  h: number;
  l: number;
  c: number;
}

export type Timeframe = 'M1' | 'M5';

export interface DataFeedAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  subscribe(pair: string, timeframe: Timeframe, cb: (candle: Candle) => void): void;
  unsubscribe(pair: string, timeframe: Timeframe): void;
}
