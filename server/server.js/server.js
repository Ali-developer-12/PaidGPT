// PaidGPT server - Day 2 backend (small Express server)
// Learning points:
// - API keys live only on the server, loaded from server/.env (never in the client)
// - CORS lets the browser client on another origin call this API safely
// - Credits are checked and deducted on the server, not trusted from the client
// - When no API key is set, endpoints answer in demo mode so the app can be tested
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const apiKey = process.env.OPENAI_API_KEY || '';
const demoMode = !apiKey;

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Basic in-memory credits for this stage (replace with a database later).
const credits = new Map();
function getCredits(userId) {
  if (!credits.has(userId)) credits.set(userId, 20);
  return credits.get(userId);
}
function spendCredit(userId) {
  const left = getCredits(userId);
  if (left <= 0) return -1;
  credits.set(userId, left - 1);
  return left - 1;
}
function userIdFrom(req) {
  return (req.body && req.body.userId) || req.get('x-user-id') || 'demo-user';
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'paidgpt-server', demoMode });
});

app.post('/api/chat', (req, res) => {
  const message = (req.body && req.body.message) || '';
  if (!message.trim()) return res.status(400).json({ error: 'message is required' });
  const userId = userIdFrom(req);
  const creditsRemaining = spendCredit(userId);
  if (creditsRemaining < 0) return res.status(402).json({ error: 'Not enough credits', creditsRemaining: 0 });
  if (demoMode) {
    return res.json({
      reply: 'Demo reply: server received your message. Add OPENAI_API_KEY in server/.env to enable real AI replies in the next stage.',
      echo: message,
      demoMode: true,
      creditsRemaining,
    });
  }
  return res.json({
    reply: 'API key is set, but the real provider call is wired in the next stage.',
    demoMode: false,
    creditsRemaining,
  });
});

app.post('/api/image', (req, res) => {
  const prompt = (req.body && req.body.prompt) || '';
  if (!prompt.trim()) return res.status(400).json({ error: 'prompt is required' });
  const userId = userIdFrom(req);
  const creditsRemaining = spendCredit(userId);
  if (creditsRemaining < 0) return res.status(402).json({ error: 'Not enough credits', creditsRemaining: 0 });
  return res.json({
    imageUrl: 'https://placehold.co/1024x1024/png?text=' + encodeURIComponent(prompt.slice(0, 40)),
    prompt,
    demoMode,
    creditsRemaining,
  });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log('PaidGPT server listening on http://localhost:' + PORT + ' (demoMode=' + demoMode + ')');
});
