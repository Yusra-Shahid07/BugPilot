import 'dotenv/config'; // sab se pehle, taake baaki files ko .env mil jaye
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import generateRoute from './routes/generate.js';
import approveRoute from './routes/approve.js';
import { AppError } from './schema.js';
import { STORAGE_INFO } from './storage/index.js';

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/generate', generateRoute);
app.use('/api/approve', approveRoute);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.', code: 'VALIDATION' });
});

// Har error isi format mein jata hai: { error, code }
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'Each image must be 5MB or smaller.',
      LIMIT_FILE_COUNT: 'You can add up to 3 screenshots.',
    };
    return res.status(400).json({ error: messages[err.code] || err.message, code: 'VALIDATION' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.', code: 'VALIDATION' });
  }
  console.error('[server] unexpected error:', err);
  res.status(500).json({ error: 'Something went wrong on the server.', code: 'SERVER_ERROR' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) console.warn('! GEMINI_API_KEY missing: Generate Bug will fail.');
  console.log(`Bugs will be saved to: ${STORAGE_INFO}`);
});
