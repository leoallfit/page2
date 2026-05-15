const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

const RESPONSES_PATH = path.join(__dirname, '../data/responses.json');

function ensureResponsesFile() {
  const dir = path.dirname(RESPONSES_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(RESPONSES_PATH)) fs.writeFileSync(RESPONSES_PATH, '[]');
}

router.post('/submit', async (req, res) => {
  try {
    const { nombre, email, edad, peso, experiencia, objetivo, telefono, acepto } = req.body;

    if (!nombre?.trim() || !email?.trim() || !edad || !peso || !experiencia || !objetivo) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }
    if (parseInt(edad) < 25) {
      return res.status(400).json({ error: 'Edad mínima: 25 años' });
    }

    const record = {
      id: Date.now(),
      fecha: new Date().toISOString(),
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      edad: parseInt(edad),
      peso: parseFloat(peso),
      experiencia,
      objetivo,
      telefono: telefono?.trim() || '',
      acepto_emails: acepto === true || acepto === 'true',
    };

    ensureResponsesFile();
    const responses = JSON.parse(fs.readFileSync(RESPONSES_PATH, 'utf8'));
    responses.push(record);
    fs.writeFileSync(RESPONSES_PATH, JSON.stringify(responses, null, 2));

    const zapierUrl = process.env.ZAPIER_WEBHOOK_URL;
    if (zapierUrl && !zapierUrl.includes('TU_ID')) {
      fetch(zapierUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      }).catch(err => console.error('[Zapier]', err.message));
    }

    res.json({ success: true, message: '¡Registro exitoso!' });
  } catch (e) {
    console.error('[forms/submit]', e);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
