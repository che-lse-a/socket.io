const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// GET /api/chat/rooms/:room/messages?page=0
router.get('/rooms/:room/messages', async (req, res) => {
  const room = req.params.room;
  const page = parseInt(req.query.page||'0');
  const pageSize = 30;
  const msgs = await Message.find({ room }).sort({ ts: -1 }).skip(page*pageSize).limit(pageSize);
  res.json({ messages: msgs.reverse() });
});

module.exports = router;
