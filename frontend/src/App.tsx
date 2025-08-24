import { useEffect, useState } from 'react';
import { useApp, Signal } from './store/useApp';
import { socket } from './lib/socket';
import Header from './components/Header';
import SignalList from './components/SignalList';
import SessionBar from './components/SessionBar';
import ChartModal from './components/ChartModal';

function App() {
  const addSignal = useApp((s) => s.addSignal);
  const [chartSignal, setChartSignal] = useState<Signal | null>(null);
  useEffect(() => {
    socket.on('signal', addSignal);
    return () => {
      socket.off('signal', addSignal);
    };
  }, [addSignal]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <main className="p-2">
        <SignalList onShowChart={setChartSignal} />
      </main>
      <SessionBar />
      <ChartModal signal={chartSignal} onClose={() => setChartSignal(null)} />
    </div>
  );
}

export default App;
