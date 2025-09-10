import express from 'express';
import multer from 'multer';
import { put } from '@vercel/blob';
import { extractWithGemini } from '../services/gemini.service';
import { extractWithGroq } from '../services/groq.service';
import Invoice from '../models/invoiceModel';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage: storage, limits: { fileSize: 25 * 1024 * 1024 } });

// ROUTE 1: Upload a PDF to Vercel Blob and return its URL as fileId
router.post('/upload', upload.single('pdf'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  try {
    const fileName = req.file.originalname;
    const blob = await put(fileName, req.file.buffer, { access: 'public', addRandomSuffix: true });
    res.status(200).json({ fileId: blob.url, fileName: fileName });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to upload file.', details: error.message });
  }
});

// ROUTE 2: Extract data from an uploaded PDF using its fileId (URL)
router.post('/extract', async (req, res) => {
  const { fileId, model } = req.body;
  if (!fileId || !model) return res.status(400).json({ error: 'Missing fileId or model.' });
  try {
    const response = await fetch(fileId);
    if (!response.ok) throw new Error(`Failed to fetch file: ${response.statusText}`);
    const fileBuffer = Buffer.from(await response.arrayBuffer());

    let extractedData;
    if (model === 'gemini') extractedData = await extractWithGemini(fileBuffer);
    else if (model === 'groq') extractedData = await extractWithGroq(fileBuffer);
    else return res.status(400).json({ error: 'Invalid model specified.' });
    
    res.status(200).json(extractedData);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to extract data.', details: error.message });
  }
});

// ROUTE 3: Save a new invoice record (Create)
router.post('/', async (req, res) => {
  try {
    const newInvoice = new Invoice(req.body);
    await newInvoice.save();
    res.status(201).json({ message: 'Invoice saved!', invoice: newInvoice });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to save invoice.', details: error.message });
  }
});

// ROUTE 4: Get all saved invoices (Read) + SEARCH
router.get('/', async (req, res) => {
  try {
    const query = req.query.q; // The search term from "?q=..."
    let filter = {};

    if (query && typeof query === 'string') {
      const searchRegex = new RegExp(query, 'i'); // 'i' for case-insensitive
      filter = {
        $or: [
          { 'vendor.name': searchRegex },
          { 'invoice.number': searchRegex },
        ],
      };
    }

    const invoices = await Invoice.find(filter).sort({ createdAt: -1 });
    res.status(200).json(invoices);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch invoices.', details: error.message });
  }
});

// ROUTE 5: Get a single invoice by its ID
router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.status(200).json(invoice);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch invoice', details: error.message });
  }
});

// ROUTE 6: Update an existing invoice by its ID
router.put('/:id', async (req, res) => {
  try {
    const updatedInvoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedInvoice) return res.status(404).json({ error: 'Invoice not found' });
    res.status(200).json({ message: 'Invoice updated!', invoice: updatedInvoice });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update invoice', details: error.message });
  }
});

// ROUTE 7: Delete an invoice by its ID
router.delete('/:id', async (req, res) => {
  try {
    const deletedInvoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!deletedInvoice) return res.status(404).json({ error: 'Invoice not found' });
    res.status(200).json({ message: 'Invoice deleted!' });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to delete invoice', details: error.message });
  }
});

export default router;