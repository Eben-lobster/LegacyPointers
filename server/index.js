const express = require('express');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = 5173;
const ESSAYS_DIR = path.join(__dirname, '..', 'essays');
const APP_DIR = path.join(__dirname, '..', 'app');

app.use(express.json());
app.use(express.static(APP_DIR));

// Ensure essays dir exists
if (!fs.existsSync(ESSAYS_DIR)) fs.mkdirSync(ESSAYS_DIR, { recursive: true });

function essayPath(id) {
  return path.join(ESSAYS_DIR, `${id}.json`);
}

function readEssay(id) {
  const file = essayPath(id);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// GET /api/essays — list all
app.get('/api/essays', (req, res) => {
  const files = fs.readdirSync(ESSAYS_DIR).filter(f => f.endsWith('.json'));
  const essays = files.map(f => {
    try { return JSON.parse(fs.readFileSync(path.join(ESSAYS_DIR, f), 'utf8')); }
    catch { return null; }
  }).filter(Boolean);
  res.json(essays);
});

// GET /api/essays/:id — single essay
app.get('/api/essays/:id', (req, res) => {
  const essay = readEssay(req.params.id);
  if (!essay) return res.status(404).json({ error: 'Not found' });
  res.json(essay);
});

// POST /api/essays — create
app.post('/api/essays', (req, res) => {
  const { title, body, author } = req.body;
  if (!title) return res.status(400).json({ error: 'title is required' });
  const id = Date.now().toString();
  const essay = { id, title, body: body ?? '', author: author ?? '', createdAt: new Date().toISOString() };
  fs.writeFileSync(essayPath(id), JSON.stringify(essay, null, 2));
  res.status(201).json(essay);
});

// PUT /api/essays/:id — update
app.put('/api/essays/:id', (req, res) => {
  const existing = readEssay(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  const updated = { ...existing, ...req.body, id: existing.id, updatedAt: new Date().toISOString() };
  fs.writeFileSync(essayPath(existing.id), JSON.stringify(updated, null, 2));
  res.json(updated);
});

// DELETE /api/essays/:id — remove
app.delete('/api/essays/:id', (req, res) => {
  const file = essayPath(req.params.id);
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'Not found' });
  fs.unlinkSync(file);
  res.status(204).end();
});

app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server running at ${url}`);
  const open = process.platform === 'win32' ? `start ${url}`
    : process.platform === 'darwin' ? `open ${url}`
    : `xdg-open ${url}`;
  exec(open);
});
