const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const CONFIG_PATH = path.join(__dirname, '../config.json');
const RESPONSES_PATH = path.join(__dirname, '../data/responses.json');
const UPLOADS_DIR = path.join(__dirname, '../../public/images');
const SECRET = process.env.JWT_SECRET || 'allfit-dev-secret';

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype);
    cb(ok ? null : new Error('Tipo de archivo no permitido'), ok);
  },
});

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Sin autorización' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { password } = req.body;
  const PASS = process.env.ADMIN_PASSWORD || 'admin123';
  if (password !== PASS) return res.status(401).json({ error: 'Contraseña incorrecta' });
  const token = jwt.sign({ role: 'admin' }, SECRET, { expiresIn: '24h' });
  res.json({ token });
});

// GET /api/admin/responses  (auth required)
router.get('/responses', auth, (req, res) => {
  try {
    const data = fs.existsSync(RESPONSES_PATH)
      ? JSON.parse(fs.readFileSync(RESPONSES_PATH, 'utf8'))
      : [];
    res.json(data);
  } catch {
    res.json([]);
  }
});

// POST /api/admin/config  (auth required)
router.post('/config', auth, (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Config inválida' });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/admin/upload  (auth required)
router.post('/upload', auth, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No se recibió imagen' });
    res.json({ url: `/public/images/${req.file.filename}` });
  });
});

// DELETE /api/admin/responses/:id  (auth required)
router.delete('/responses/:id', auth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let data = fs.existsSync(RESPONSES_PATH)
      ? JSON.parse(fs.readFileSync(RESPONSES_PATH, 'utf8'))
      : [];
    data = data.filter(r => r.id !== id);
    fs.writeFileSync(RESPONSES_PATH, JSON.stringify(data, null, 2));
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
