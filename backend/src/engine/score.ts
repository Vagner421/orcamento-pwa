import { PatternResult } from './patterns';

export interface ScoreContext {
  pattern: PatternResult;
  confluences: number;
  penalties: number;
}

export function scoreSignal(ctx: ScoreContext): number {
  let score = 0;
  if (ctx.pattern) score += 40;
  score += ctx.confluences * 10;
  score -= ctx.penalties * 10;
  return Math.max(0, Math.min(100, score));
}
