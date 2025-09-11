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
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({ message: 'API is running!' });
});

app.use('/api/invoices', invoiceRoutes);

// Export the app for Vercel (serverless) to use.
// IMPORTANT: do NOT call app.listen() here.
export default app;