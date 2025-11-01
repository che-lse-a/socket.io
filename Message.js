const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  room: { type: String, required: true },
  fromId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  fromName: String,
  toId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  text: String,
  type: { type: String, default: 'text' },
  ts: { type: Date, default: Date.now },
  reactions: { type: Map, of: [String], default: {} },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

module.exports = mongoose.model('Message', MessageSchema);
