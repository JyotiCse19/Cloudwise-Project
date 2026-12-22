import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { MongoClient, GridFSBucket } from 'mongodb';
import { advise } from './advisor.js';

const { MONGODB_URI, EVAL_EMAIL, EVAL_PASSWORD, TOKEN_SECRET, FRONTEND_URL, PORT = 5000 } = process.env;
if (!MONGODB_URI || !EVAL_EMAIL || !EVAL_PASSWORD || !TOKEN_SECRET) throw new Error('Set the variables listed in README.md');

const db = (await new MongoClient(MONGODB_URI).connect()).db('cloudwise');
const files = new GridFSBucket(db, { bucketName: 'reports' });
const app = express();
app.use(cors({ origin: FRONTEND_URL || 'http://localhost:5173' }), express.json());

app.get('/health', (req, res) => res.json({
  roll_no: '2500320100600', problem: 'CloudWise',
  commit: process.env.RENDER_GIT_COMMIT || 'local'
}));

const token = crypto.createHmac('sha256', TOKEN_SECRET).update(EVAL_EMAIL).digest('hex');
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (email !== EVAL_EMAIL || password !== EVAL_PASSWORD) return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token });
});
app.use('/api', (req, res, next) =>
  req.headers.authorization === `Bearer ${token}` ? next() : res.status(401).json({ error: 'Log in first' }));

app.post('/api/advise', async (req, res, next) => {
  try {
    const { users, storage, budget, control } = req.body;
    const input = { users: Number(users), storage: Number(storage), budget: Number(budget), control };
    if (![input.users, input.storage, input.budget].every(n => n >= 0)) return res.status(400).json({ error: 'Enter numbers of 0 or more' });
    const result = advise(input);
    await db.collection('history').insertOne({ input, result, at: new Date() });
    const text = [`CloudWise report`, `Model: ${result.model}`, result.reason,
      ...result.costs.map(c => `${c.provider}: $${c.monthly}/month`)].join('\n');
    files.openUploadStream(`report-${Date.now()}.txt`).end(text);
    res.json({ ...result, report: text });
  } catch (e) { next(e); }
});
app.get('/api/history', async (req, res, next) => {
  try { res.json(await db.collection('history').find().sort({ at: -1 }).limit(5).toArray()); }
  catch (e) { next(e); }
});
app.listen(PORT, () => console.log(`API on ${PORT}`));
