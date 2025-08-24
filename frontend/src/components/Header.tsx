import { useEffect, useState } from 'react';
import { useApp } from '../store/useApp';
import { socket } from '../lib/socket';

const PAIRS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'EURJPY', 'GBPJPY', 'EURGBP'];

export default function Header() {
  const timeframe = useApp((s) => s.timeframe);
  const setTimeframe = useApp((s) => s.setTimeframe);
  const pairs = useApp((s) => s.pairs);
  const setPairs = useApp((s) => s.setPairs);
  const [status, setStatus] = useState('disconnected');

  useEffect(() => {
    const update = () => setStatus(socket.connected ? 'connected' : 'disconnected');
    socket.on('connect', update);
    socket.on('disconnect', update);
    update();
    return () => {
      socket.off('connect', update);
      socket.off('disconnect', update);
    };
  }, []);

  const togglePair = (p: string) => {
    if (pairs.includes(p)) setPairs(pairs.filter((x) => x !== p));
    else setPairs([...pairs, p]);
  };

  return (
    <header className="p-2 flex flex-col gap-2 bg-gray-800">
      <div className="flex items-center gap-2">
        <span>Timeframe:</span>
        {(['M1', 'M5'] as const).map((tf) => (
          <button
            key={tf}
            className={`px-2 py-1 rounded ${timeframe === tf ? 'bg-blue-500' : 'bg-gray-700'}`}
            onClick={() => setTimeframe(tf)}
          >
            {tf}
          </button>
        ))}
        <span className={`ml-auto text-sm ${status === 'connected' ? 'text-green-400' : 'text-red-400'}`}>{status}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {PAIRS.map((p) => (
          <label key={p} className="flex items-center gap-1 text-sm">
            <input
              type="checkbox"
              checked={pairs.includes(p)}
              onChange={() => togglePair(p)}
            />
            {p}
          </label>
        ))}
      </div>
    </header>
  );
}
