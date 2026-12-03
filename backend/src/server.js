import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './services/socket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const PORT = process.env.PORT || 5000;

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Connect to Database
connectDB();

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
initSocket(httpServer);

// Start server
httpServer.listen(PORT, () => {
  console.log(`\n🚀 PRINTO ERP-CRM Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  console.log(`🌐 Base URL: http://localhost:${PORT}`);
  console.log(`📡 Socket.IO Real-time Gateway initialized`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Closing HTTP server...');
  httpServer.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});
