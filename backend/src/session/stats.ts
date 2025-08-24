interface Stats {
  wins: number;
  losses: number;
}

const stats: Stats = { wins: 0, losses: 0 };

export function markResult(result: 'win' | 'loss'): void {
  if (result === 'win') stats.wins++;
  else stats.losses++;
}

export function getStats(): Stats {
  return stats;
}
