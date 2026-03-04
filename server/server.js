import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import connectDB from './config/mongodb.js';
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoute.js';


const app =express();

const port =process.env.PORT || 4000;
connectDB();
// const allowedOrigins = ['http://localhost:5173'];

// app.use(cors({ origin: allowedOrigins ,credentials: true}));


const allowedOrigins = ['http://localhost:5173'];



app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin : allowedOrigins ,credentials: true}));
app.use((req, res, next) => {
  console.log("➡️ Incoming request:", req.method, req.originalUrl);
  next();
});

//API ENDPOINTS
app.get('/',(req,res)=>{
    res.send('API is working,ok? ')
});
app.use('/api/auth',authRouter)
app.use('/api/user', userRouter)




app.listen(port,()=>{
    console.log(`server is running at PORT ${port}`)
})