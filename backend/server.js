require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const FRONTEND = path.join(__dirname, '../frontend');
const PUBLIC = path.join(__dirname, '../public');
const CONFIG_PATH = path.join(__dirname, 'config.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(FRONTEND));
app.use('/public', express.static(PUBLIC));

// Public config
app.get('/api/config', (req, res) => {
  try {
    res.json(JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')));
  } catch {
    res.status(500).json({ error: 'Config not found' });
  }
});

// API routes
app.use('/api/forms', require('./routes/forms'));
app.use('/api/admin', require('./routes/admin'));

// Admin panel — solo accesible desde localhost
app.get('/admin', (req, res) => {
  const ip = req.ip || req.connection.remoteAddress || '';
  const isLocal = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  if (!isLocal) return res.status(403).send('Acceso denegado');
  res.sendFile(path.join(FRONTEND, 'admin.html'));
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(FRONTEND, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✅  ALLFIT server → http://localhost:${PORT}`);
  console.log(`🔑  Admin panel  → http://localhost:${PORT}/admin\n`);
});
