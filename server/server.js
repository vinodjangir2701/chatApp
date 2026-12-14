import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRouter from './routers/auth.router.js';
import chatRouter from './routers/chat.router.js';
import cookieParser from 'cookie-parser';
import { socketAuth } from "./middlewares/socketAuth.js";


// ---------------------------------------------------------- 

import http from "http";
import { Server } from "socket.io";

// ---------------------------------------------------------- 


import dns from "node:dns";
import { connectDB } from './config/db.js';

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(","));
}


const app = express();
app.use(cookieParser());
app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}))

app.get("/", (req, res) => {
  res.send("ChatApp API is running");              // just for testing on deployment
});

app.use('/api/auth', userRouter);
app.use('/api', chatRouter);



// ---------------------------------------------------------- 

const server = http.createServer(app)

const io = new Server(server, {
  cors: {origin: process.env.CLIENT_URL, credentials: true}
});

app.set("io", io);
io.use(socketAuth);

io.on("connection", (socket) => {
  const userId = socket.user._id.toString();
  socket.join(userId);

  console.log("Socket connected:", socket.user.name, socket.id);

  socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", socket.user.name, reason);
  });
});

server.listen(process.env.PORT || 5000, () => {
  console.log("Server is running on port", process.env.PORT || 5000);
});


// ---------------------------------------------------------- 


connectDB().then(() => {
  console.log("MongoDB Connected Successfully");
}).catch((err) => {
  console.error("MongoDB Connection Error:", err);
});
