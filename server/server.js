import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import userRouter from './routers/auth.router.js';
import chatRouter from './routers/chat.router.js';
import cookieParser from 'cookie-parser';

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


 