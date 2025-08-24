import { useApp } from '../store/useApp';

export default function SessionBar() {
  const wins = useApp((s) => s.wins);
  const losses = useApp((s) => s.losses);
  const mark = useApp((s) => s.markResult);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 p-2 flex gap-2 justify-center text-sm">
      <span>W: {wins}</span>
      <span>L: {losses}</span>
      <button className="bg-green-600 px-2 rounded" onClick={() => mark('win')}>
        Win
      </button>
      <button className="bg-red-600 px-2 rounded" onClick={() => mark('loss')}>
        Loss
      </button>
    </div>
  );
}
