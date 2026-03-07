#!/usr/bin/env node
/**
 * Backend server for multi-agent orchestration demo
 * Listens on configurable PORT (default 3000)
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Hello endpoint
app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from Backend!',
    timestamp: new Date().toISOString(),
    service: 'backend',
    port: PORT
  });
});

// Version endpoint
app.get('/api/version', (req, res) => {
  res.json({
    version: '1.0.0',
    service: 'backend-hello-world'
  });
});

// Criar Música endpoint
app.post('/api/musicas', (req, res) => {
  const { titulo, artista, album, genero, ano } = req.body;
  res.status(201).json({
    id: 1, // Mocked ID
    titulo: titulo || 'Bohemian Rhapsody',
    artista: artista || 'Queen',
    album: album || 'A Night at the Opera',
    genero: genero || 'Rock',
    ano: ano || 1975
  });
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`✅ Backend server running on http://${HOST}:${PORT}`);
  console.log(`📍 GET http://localhost:${PORT}/api/hello`);
  console.log(`📍 GET http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});
