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

// Comida Alema endpoint
app.get('/api/comida-alema', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const contractPath = path.join(__dirname, 'contracts', 'feature-JIRA-101-pratos-alemaes.json');
    if (!fs.existsSync(contractPath)) throw new Error('Contract asset not found');
    const contractData = require(contractPath);
    res.json(contractData);
  } catch (error) {
    res.status(500).json({ error: 'Local contract asset not found', details: error.message });
  }
});

// Criar Carro endpoint [CD-065]
app.post('/api/carros', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const mockPath = path.join(__dirname, 'contracts', 'feature-CD-065-carro.json');

    if (!fs.existsSync(mockPath)) {
      return res.status(404).json({ error: 'Carro mock contract not found' });
    }

    const mockResponse = JSON.parse(fs.readFileSync(mockPath, 'utf8'));

    // Simula criação: Retorna o mock com status 201
    res.status(201).json(mockResponse);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error', details: error.message });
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
