require('dotenv').config();

﻿const express = require('express');
const path = require('path');
const fs = require('fs');
const os = require('os');
const app = express();
const port = process.env.PORT || 8081;
const humanPackagePath = path.join(__dirname, '../node_modules/@vladmandic/human');
const {
  isReservationEmailConfigured,
  sendReservationReceivedEmail,
  sendPoolReservationReceivedEmail,
  validateReservationEmailPayload,
  validatePoolReservationEmailPayload,
} = require('./reservation-email');

app.use(express.json());

const poolInvoicesPath = path.join(__dirname, '../db/pool-invoices.json');

function readPoolInvoices() {
  try {
    return JSON.parse(fs.readFileSync(poolInvoicesPath, 'utf8')) || [];
  } catch {
    return [];
  }
}

function writePoolInvoices(invoices) {
  fs.mkdirSync(path.dirname(poolInvoicesPath), { recursive: true });
  fs.writeFileSync(poolInvoicesPath, JSON.stringify(invoices, null, 2), 'utf8');
}

function getLanAddress() {
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if (address.family === 'IPv4' && !address.internal) return address.address;
    }
  }
  return null;
}

app.use('/vendor/human/dist', express.static(path.join(humanPackagePath, 'dist'), {
  fallthrough: false,
  index: false
}));
app.use('/vendor/human/models', express.static(path.join(humanPackagePath, 'models'), {
  fallthrough: false,
  index: false
}));

// Servir arquivos estáticos do frontend (garante index.html por padrão)
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath, { index: 'index.html', extensions: ['html'] }));

// Força a raiz a servir index.html explicitamente (evita listagem de diretório)
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Se uma rota corresponder a uma pasta no frontend, servir o index dessa pasta
app.use((req, res, next) => {
  const requestedPath = path.join(frontendPath, req.path);
  fs.stat(requestedPath, (err, stat) => {
    if (!err && stat.isDirectory()) {
      const f = path.join(requestedPath, 'index.html');
      return res.sendFile(f, (err2) => {
        if (err2) next();
      });
    }
    next();
  });
});

// API endpoints
app.post('/api/logout', (req, res) => {
  return res.status(200).json({ message: 'Logout realizado com sucesso' });
});

app.get('/api/network-address', (req, res) => {
  res.status(200).json({
    address: getLanAddress(),
    port,
  });
});

app.post('/api/pool-invoices/sync', (req, res) => {
  if (!Array.isArray(req.body?.invoices)) {
    return res.status(400).json({ error: 'Lista de faturas invalida' });
  }
  writePoolInvoices(req.body.invoices);
  return res.status(200).json({ synced: req.body.invoices.length });
});

app.post('/api/pool-invoices', (req, res) => {
  if (!req.body?.id) {
    return res.status(400).json({ error: 'ID da fatura invalido' });
  }
  const invoices = readPoolInvoices();
  const index = invoices.findIndex(invoice => invoice.id === req.body.id);
  if (index >= 0) invoices[index] = req.body;
  else invoices.push(req.body);
  writePoolInvoices(invoices);
  return res.status(200).json(req.body);
});

app.get('/api/pool-invoices/:id', (req, res) => {
  const invoice = readPoolInvoices().find(item => item.id === req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Pulseira nao encontrada' });
  return res.status(200).json(invoice);
});

app.delete('/api/pool-invoices/:id', (req, res) => {
  const invoices = readPoolInvoices();
  const nextInvoices = invoices.filter(invoice => invoice.id !== req.params.id);
  writePoolInvoices(nextInvoices);
  return res.status(200).json({ deleted: true });
});

app.post('/api/reservation-confirmation', async (req, res) => {
  const validationError = validateReservationEmailPayload(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  if (!isReservationEmailConfigured()) {
    return res.status(503).json({
      error: 'Email não configurado. Verifique SMTP_PROVIDER, SMTP_USER e as credenciais indicadas em .env.example.',
    });
  }

  try {
    await sendReservationReceivedEmail(req.body);
    return res.status(202).json({ sent: true });
  } catch (error) {
    console.error('Falha no envio do email de recepção:', error.code || error.name || 'erro desconhecido');
    return res.status(502).json({
      error: 'O provedor recusou o envio. Confirme a autenticação e se o SMTP está ativado para esta conta.',
    });
  }
});

app.post('/api/pool-reservation-confirmation', async (req, res) => {
  const validationError = validatePoolReservationEmailPayload(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  if (!isReservationEmailConfigured()) {
    return res.status(503).json({
      error: 'Email não configurado. Verifique SMTP_PROVIDER, SMTP_USER e as credenciais indicadas em .env.example.',
    });
  }

  try {
    await sendPoolReservationReceivedEmail(req.body);
    return res.status(202).json({ sent: true });
  } catch (error) {
    console.error('Falha no envio do email de recepção da piscina:', error.code || error.name || 'erro desconhecido');
    return res.status(502).json({
      error: 'O provedor recusou o envio. Confirme a autenticação e se o SMTP está ativado para esta conta.',
    });
  }
});

// SPA fallback - serve index.html para rotas não encontradas
app.use((req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Muda o diretório de trabalho para o frontend para facilitar operações relativas
try {
  process.chdir(frontendPath);
  console.log('Diretório de trabalho alterado para:', process.cwd());
} catch (err) {
  console.warn('Não foi possível alterar o diretório de trabalho:', err.message);
}

app.listen(port, () => {
  console.log(`Gestão Hotelar server escutando na porta ${port}`);
  if (!isReservationEmailConfigured()) {
    console.warn('Email de reservas inativo: configure SMTP_PROVIDER, SMTP_USER e a autenticação do provedor.');
  }

  if (process.env.NODE_ENV !== 'production') {
    const { exec } = require('child_process');
    const url = `http://localhost:${port}`;
    setTimeout(() => {
      let cmd;
      if (process.platform === 'win32') cmd = `start "" "${url}"`;
      else if (process.platform === 'darwin') cmd = `open "${url}"`;
      else cmd = `xdg-open "${url}"`;
      exec(cmd, (err) => {
        if (err) console.warn('Não foi possível abrir o navegador automaticamente:', err.message);
      });
    }, 600);
  }
});
