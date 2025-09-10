import express, { Request, Response } from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import connectDB from './config/db';
import invoiceRoutes from './routes/invoiceRoutes'; 

dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 8000;

// Middlewares
app.use(cors());
// Increase the limit to accept larger JSON payloads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ message: 'API is running!' });
});

// Use the invoice routes
app.use('/api/invoices', invoiceRoutes); 

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});