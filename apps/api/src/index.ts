import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import connectDB from './config/db';
import invoiceRoutes from './routes/invoiceRoutes';

dotenv.config();

// Connect to DB (catch errors so serverless doesn't crash silently)
connectDB().catch((err) => {
  console.error('DB connection error', err);
});

const app = express();

// Middlewares

// Configure CORS to allow requests specifically from live frontend URL
const corsOptions = {
  origin: 'https://flowbitai-assignment-web.vercel.app', // <-- Use my live frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({ message: 'API is running!' });
});

app.use('/api/invoices', invoiceRoutes);

// Export the app for Vercel (serverless) to use.
// IMPORTANT: do NOT call app.listen() here.
export default app;