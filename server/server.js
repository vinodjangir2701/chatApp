import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRouter from './routers/auth.router.js';
import chatRouter from './routers/chat.router.js';
import cookieParser from 'cookie-parser';

import dns from "node:dns";

import { connectDB } from './config/db.js';
 
dns.setServers([
  "8.8.8.8",
  "8.8.4.4",
  "10.194.244.179",
  "192.168.0.1"
]);

// dns.setServers(["192.168.0.1"]);

const app = express();
app.use(cookieParser());
app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}))


app.use('/api/auth', userRouter);
app.use('/api', chatRouter);


connectDB().then(
  () => {
    app.listen(process.env.PORT, () => {
      console.log('Server is running on port', process.env.PORT);
    });
  }
).catch((err) => {
  console.log(err.message);
});


 