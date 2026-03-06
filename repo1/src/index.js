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

// Comida Alema endpoint - Contract-Driven Development
// Follows strictly c:\Projetos\Fer-particular\all-pastas\.agents\contracts\api-comida-alema-GET.json
app.get('/api/comida-alema', (req, res) => {
  try {
    const contract = require('../../.agents/contracts/api-comida-alema-GET.json');
    res.json(contract.expected_mock_response);
  } catch (error) {
    res.status(500).json({ error: 'Contract not found' });
  }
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
