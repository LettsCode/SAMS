import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Stage 3: POST /api/transcribe — Gemini STT (not yet implemented)
app.post('/api/transcribe', (req, res) => {
  res.status(501).json({ error: 'Transcription not yet implemented — coming in Stage 3 (Gemini STT)' });
});

// Stage 7: POST /api/synthesize — ElevenLabs TTS (not yet implemented)
app.post('/api/synthesize', (req, res) => {
  res.status(501).json({ error: 'Synthesis not yet implemented — coming in Stage 7 (ElevenLabs TTS)' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`SAMS backend running on http://localhost:${port}`);
});
