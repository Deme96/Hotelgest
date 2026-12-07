require('dotenv').config();

﻿const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = process.env.PORT || 8081;
const humanPackagePath = path.join(__dirname, '../node_modules/@vladmandic/human');

app.use(express.json());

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
