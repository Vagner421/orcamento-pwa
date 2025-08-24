import dotenv from 'dotenv';

dotenv.config();

export const USE_MOCK_FEED = process.env.USE_MOCK_FEED !== 'false';
export const PAIRS = (process.env.PAIRS || '').split(',').filter(Boolean);
export const TIMEFRAMES = (process.env.TIMEFRAMES || '').split(',').filter(Boolean) as Array<'M1' | 'M5'>;
export const SCORE_MIN = Number(process.env.SCORE_MIN || 70);
export const SESSIONS_ALLOWED_HOURS = (process.env.SESSIONS_ALLOWED_HOURS || '')
  .split(',')
  .filter(Boolean);
