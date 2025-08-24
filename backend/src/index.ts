import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { MockAdapter } from './feed/MockAdapter';
import { USE_MOCK_FEED, PAIRS, TIMEFRAMES, SCORE_MIN } from './config';
import { SignalEngine } from './engine/signalEngine';
import { getStats, markResult } from './session/stats';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.send('ok'));
app.get('/config', (_req, res) => {
  res.json({ pairs: PAIRS, timeframes: TIMEFRAMES, scoreMin: SCORE_MIN });
});
app.post('/signals/mark-result', (req, res) => {
  const { result } = req.body;
  if (result === 'win' || result === 'loss') {
    markResult(result);
    res.json(getStats());
  } else {
    res.status(400).send('Invalid result');
  }
});

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

const adapter = new MockAdapter();
const engine = new SignalEngine(adapter);

io.on('connection', (socket) => {
  console.log('client connected');
});

engine.on('signal', (signal) => {
  io.emit('signal', signal);
});

adapter.connect().then(() => {
  engine.start(PAIRS, TIMEFRAMES);
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
