require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chatapp';

async function run(){
  await mongoose.connect(MONGO);
  console.log('connected');
  const users = [
    { username: 'alice', password: 'alicepass' },
    { username: 'bob', password: 'bobpass' },
    { username: 'charlie', password: 'charliepass' }
  ];
  for(const u of users){
    const exists = await User.findOne({ username: u.username });
    if(!exists){
      const hash = bcrypt.hashSync(u.password, 8);
      await User.create({ username: u.username, passwordHash: hash });
      console.log('created', u.username);
    } else {
      console.log('exists', u.username);
    }
  }
  process.exit(0);
}

run().catch(e=>{ console.error(e); process.exit(1); });
