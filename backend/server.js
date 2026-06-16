const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const ruleRoutes = require('./routes/rules');
const threatRoutes = require('./routes/threats');
const logRoutes = require('./routes/logs');
const alertRoutes = require('./routes/alerts');
const { simulateTraffic } = require('./utils/trafficSimulator');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] }
});

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// Attach io to req so routes can emit events
app.use((req, _res, next) => { req.io = io; next(); });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/alerts', alertRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Socket.io
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`NetGuard AI backend running on port ${PORT}`);
      // Start traffic simulation (emits real-time events via socket)
      simulateTraffic(io);
    });
  })
  .catch((err) => { console.error('MongoDB connection error:', err); process.exit(1); });
