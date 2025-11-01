require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const { attachChatSockets } = require('./sockets/chatSocket');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chatapp';
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret123';
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/api/chat', chatRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

attachChatSockets(io);

mongoose.connect(MONGO).then(() => {
  console.log('Connected to MongoDB');
  server.listen(PORT, () => console.log('Server listening on', PORT));
}).catch(err => {
  console.error('MongoDB connection error', err);
  process.exit(1);
});
