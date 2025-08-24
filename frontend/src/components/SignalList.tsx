import { useApp } from '../store/useApp';
import SignalCard from './SignalCard';
import { Signal } from '../store/useApp';

interface Props {
  onShowChart: (s: Signal) => void;
}

export default function SignalList({ onShowChart }: Props) {
  const signals = useApp((s) => s.signals);
  return (
    <div>
      {signals.map((s) => (
        <SignalCard key={s.at + s.pair} signal={s} onShow={() => onShowChart(s)} />
      ))}
    </div>
  );
}
