const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret123';

// Attach chat socket handlers to io
function attachChatSockets(io){
  // simple maps
  const socketUser = new Map(); // socketId -> { userId, username }
  const userSocket = new Map(); // userId -> socketId

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('auth error'));
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      socket.user = payload;
      return next();
    } catch (err) {
      return next(new Error('auth error'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, username } = socket.user;
    socketUser.set(socket.id, { userId, username });
    userSocket.set(String(userId), socket.id);

    const publicRoom = 'global';
    socket.join(publicRoom);

    // notify online
    io.emit('user:online', { userId, username, online: true });

    // send online list (just IDs)
    socket.emit('online:list', Array.from(userSocket.keys()));

    // load recent messages for global
    Message.find({ room: publicRoom }).sort({ ts: -1 }).limit(50).then(ms=>{
      socket.emit('messages:page', { room: publicRoom, page: 0, messages: ms.reverse() });
    }).catch(()=>{});

    socket.on('message:send', async (payload, ack) => {
      try{
        const room = payload.room || publicRoom;
        const m = await Message.create({
          room,
          fromId: userId,
          fromName: username,
          toId: payload.toId || null,
          text: payload.text || '',
          type: payload.type || 'text'
        });
        io.to(room).emit('message:new', m);
        if(ack) ack({ ok: true, id: m._id });
      }catch(e){
        if(ack) ack({ ok:false });
      }
    });

    socket.on('typing', ({ room, isTyping })=>{
      socket.to(room||publicRoom).emit('typing', { userId, username, isTyping });
    });

    socket.on('message:read', async ({ messageId })=>{
      const m = await Message.findById(messageId);
      if(m){
        if(!m.readBy.includes(userId)) m.readBy.push(userId);
        await m.save();
        io.to(m.room).emit('message:read:ack', { messageId, userId });
      }
    });

    socket.on('message:react', async ({ messageId, reaction })=>{
      const m = await Message.findById(messageId);
      if(!m) return;
      m.reactions = m.reactions || {};
      const arr = m.reactions.get ? m.reactions.get(reaction) || [] : (m.reactions[reaction]||[]);
      if(!arr.includes(String(userId))) arr.push(String(userId));
      if(m.reactions.get) m.reactions.set(reaction, arr);
      else m.reactions[reaction]=arr;
      await m.save();
      io.to(m.room).emit('message:reaction', { messageId, reaction, by: userId });
    });

    socket.on('private:join', ({ otherUserId })=>{
      const room = [String(userId), String(otherUserId)].sort().join(':');
      socket.join(room);
      socket.emit('private:joined', { room });
      // optionally send previous messages
    });

    socket.on('disconnect', ()=>{
      socketUser.delete(socket.id);
      userSocket.delete(String(userId));
      io.emit('user:online', { userId, username, online: false });
    });
  });
}

module.exports = { attachChatSockets };
