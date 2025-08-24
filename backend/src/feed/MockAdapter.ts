import { Candle, DataFeedAdapter, Timeframe } from './DataFeedAdapter';

interface SubKey {
  pair: string;
  timeframe: Timeframe;
}

export class MockAdapter implements DataFeedAdapter {
  private intervalIds: Map<string, NodeJS.Timeout> = new Map();

  async connect(): Promise<void> {
    /* no-op */
  }

  async disconnect(): Promise<void> {
    this.intervalIds.forEach((id) => clearInterval(id));
    this.intervalIds.clear();
  }

  subscribe(pair: string, timeframe: Timeframe, cb: (candle: Candle) => void): void {
    const key = `${pair}-${timeframe}`;
    if (this.intervalIds.has(key)) return;
    let lastClose = 1 + Math.random();
    const interval = timeframe === 'M1' ? 60_000 : 300_000;
    const tick = () => {
      const o = lastClose;
      const c = o + (Math.random() - 0.5) * 0.001;
      const h = Math.max(o, c) + Math.random() * 0.0005;
      const l = Math.min(o, c) - Math.random() * 0.0005;
      lastClose = c;
      cb({ t: Date.now(), o, h, l, c });
    };
    tick();
    const id = setInterval(tick, interval);
    this.intervalIds.set(key, id);
  }

  unsubscribe(pair: string, timeframe: Timeframe): void {
    const key = `${pair}-${timeframe}`;
    const id = this.intervalIds.get(key);
    if (id) {
      clearInterval(id);
      this.intervalIds.delete(key);
    }
  }
}
