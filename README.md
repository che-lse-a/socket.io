Socket.io Real-time Chat App (Local MongoDB version)
===================================================

Quick start
1. Ensure you have Node.js (v18+) and MongoDB installed locally and running.
   Start MongoDB (on many systems): `sudo service mongod start` or using mongosh/mongod.

2. Unzip and open a terminal.

Server:
  cd server
  cp .env.example .env
  # optionally edit .env
  npm install
  npm run seed   # creates demo users: alice/bob/charlie (passwords: alicepass/bobpass/charliepass)
  npm run dev    # or npm start

Client:
  cd client
  npm install
  npm run dev

Visit the client (usually http://localhost:5173). Login using seeded accounts or register.

Notes:
- The server uses JWT auth; sockets expect the token via socket auth.
- This project uses a local MongoDB connection: mongodb://127.0.0.1:27017/chatapp
- For production, secure JWT secret and enable proper CORS/HTTPS.
