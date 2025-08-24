import { useEffect, useRef } from 'react';
import { createChart, IChartApi } from 'lightweight-charts';
import { Signal } from '../store/useApp';

interface Props {
  signal: Signal | null;
  onClose: () => void;
}

export default function ChartModal({ signal, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi>();

  useEffect(() => {
    if (ref.current && !chart.current) {
      chart.current = createChart(ref.current, { width: 300, height: 200 });
    }
  }, []);

  if (!signal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
      <div className="bg-gray-800 p-4 rounded">
        <div ref={ref}></div>
        <button className="mt-2 bg-blue-600 px-2 rounded" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  );
}
