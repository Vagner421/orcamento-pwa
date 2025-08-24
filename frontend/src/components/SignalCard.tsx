import { Signal } from '../store/useApp';

interface Props {
  signal: Signal;
  onShow: () => void;
}

export default function SignalCard({ signal, onShow }: Props) {
  return (
    <div className="border border-gray-700 p-2 rounded mb-2 bg-gray-800">
      <div className="flex justify-between items-center">
        <h3 className="font-bold">
          {signal.pair} • {signal.timeframe} • {signal.direction}
        </h3>
        <span className={`px-2 rounded ${signal.score >= 80 ? 'bg-green-600' : 'bg-yellow-600'}`}>{signal.score}</span>
      </div>
      <div className="text-sm opacity-80">
        {new Date(signal.at).toLocaleTimeString()} · exp: {signal.expiryInCandles} · {signal.setup}
      </div>
      <div className="text-xs mt-1">
        {Object.values(signal.rationale).join('; ')}
      </div>
      <button className="mt-2 text-blue-400 underline text-xs" onClick={onShow}>
        Mostrar no Gráfico
      </button>
    </div>
  );
}
