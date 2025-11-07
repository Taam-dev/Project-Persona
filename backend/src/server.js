// src/server.js - Đảm bảo có đoạn này
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { createServer } = require('http');
const { Server } = require('socket.io');
const messagesRouter = require('./routes/messages');

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Import routes
const authRouter = require('./routes/auth');
const personasRouter = require('./routes/personas');
const { handleChatMessage } = require('./controllers/chatController');

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/messages', messagesRouter);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Mini Janitor AI API is running!' });
});

app.use('/api/auth', authRouter);        // Auth routes
app.use('/api/personas', personasRouter); // Personas routes

// Socket.io connection
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);
  
  socket.on('sendMessage', (data) => {
    handleChatMessage(io, socket, data);
  });
  
  socket.on('disconnect', () => {
    console.log('👋 User disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});