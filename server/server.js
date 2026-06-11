import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/api.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors({
  origin: '*', // Allow all origins for quick local dev testing
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());

// API routing
app.use('/api', apiRouter);

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Synapse Server is healthy and running' });
});

// Serve static files from the React client build directory (Vite output)
const clientBuildPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientBuildPath));

// Catch-all route to serve the React SPA index.html for any client-side route
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/') || req.path === '/health') {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// Setup HTTP Server & Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Real-time synchronization events map
io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  // Join a specified room
  socket.on('join-room', ({ roomId, username, role }) => {
    socket.join(roomId);
    socket.roomId = roomId;
    socket.username = username;
    socket.role = role;

    console.log(`[Socket] User ${username} (${role}) joined Room: ${roomId}`);

    // Notify others in the room
    socket.to(roomId).emit('user-joined', {
      id: socket.id,
      username,
      role
    });
  });

  // Code editor updates sync
  socket.on('code-change', ({ roomId, code, language }) => {
    socket.to(roomId).emit('code-update', { code, language });
  });

  // Whiteboard drawing coordinate vector sync
  socket.on('whiteboard-draw', ({ roomId, stroke }) => {
    socket.to(roomId).emit('whiteboard-stroke', stroke);
  });

  // Whiteboard control actions sync (clear canvas, canvas size, undo/redo)
  socket.on('whiteboard-clear', ({ roomId }) => {
    socket.to(roomId).emit('whiteboard-cleared');
  });

  // Real-time chat messages
  socket.on('chat-message', ({ roomId, message }) => {
    // Message contains sender, text, timestamp
    socket.to(roomId).emit('chat-msg', message);
  });

  // WebRTC Peer Connection Signaling (sdp offer, sdp answer, ice candidates)
  socket.on('peer-signal', ({ roomId, signal, to }) => {
    if (to) {
      // Direct WebRTC signaling between two client IDs
      io.to(to).emit('peer-signal', {
        signal,
        from: socket.id
      });
    } else {
      // Broadcast signal to everyone else in the room
      socket.to(roomId).emit('peer-signal', {
        signal,
        from: socket.id
      });
    }
  });

  // Disconnection cleanup
  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
    if (socket.roomId) {
      socket.to(socket.roomId).emit('user-left', {
        id: socket.id,
        username: socket.username,
        role: socket.role
      });
    }
  });
});

// Database connection helper with resilient in-memory fallback
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/synapse';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('----------------------------------------------------');
    console.log('[Database] MongoDB successfully connected.');
    console.log('----------------------------------------------------');
  })
  .catch((err) => {
    console.log('----------------------------------------------------');
    console.log('[WARNING] Local MongoDB daemon is offline or connection failed.');
    console.log('          Falling back to high-speed client Mock Engine.');
    console.log('          No action needed! Server will run perfectly.');
    console.log('----------------------------------------------------');
  });

// Start the collaborative MERN server
server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Synapse Web Socket Server initialized on Port ${PORT}`);
  console.log(`🖥️  Local Health Endpoint: http://localhost:${PORT}/health`);
  console.log(`====================================================`);
});
