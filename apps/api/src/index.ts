import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import connectDB from './config/db';
import invoiceRoutes from './routes/invoiceRoutes';

dotenv.config();

connectDB().catch((err) => {
  console.error('DB connection error', err);
  process.exit(1);
});

const app = express();

// --- THIS IS THE FINAL CORS FIX ---
// This configuration is the most permissive and will allow all requests from your frontend.
// It MUST be placed before your routes.
app.use(cors({
  origin: '*', // Allows all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // Allows all standard methods
  allowedHeaders: ['Content-Type', 'Authorization'], // Allows common headers
}));

// Middlewares
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Routes
app.get('/', (_req, res) => {
  res.status(200).json({ message: 'API is running!' });
});

app.use('/api/invoices', invoiceRoutes);

export default app;