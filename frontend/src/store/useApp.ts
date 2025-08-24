import create from 'zustand';

export interface Signal {
  pair: string;
  timeframe: string;
  setup: string;
  direction: 'CALL' | 'PUT';
  expiryInCandles: number;
  score: number;
  at: number;
  rationale: Record<string, string>;
}

interface AppState {
  signals: Signal[];
  timeframe: 'M1' | 'M5';
  pairs: string[];
  wins: number;
  losses: number;
  addSignal: (s: Signal) => void;
  setTimeframe: (t: 'M1' | 'M5') => void;
  setPairs: (p: string[]) => void;
  markResult: (r: 'win' | 'loss') => void;
}

export const useApp = create<AppState>((set) => ({
  signals: [],
  timeframe: 'M1',
  pairs: [],
  wins: 0,
  losses: 0,
  addSignal: (s) => set((state) => ({ signals: [s, ...state.signals].slice(0, 100) })),
  setTimeframe: (t) => set({ timeframe: t }),
  setPairs: (p) => set({ pairs: p }),
  markResult: (r) => set((s) => ({ wins: s.wins + (r === 'win' ? 1 : 0), losses: s.losses + (r === 'loss' ? 1 : 0) })),
}));
