import mongoose, { Schema, Document } from 'mongoose';

// Define the structure of a line item
const LineItemSchema = new Schema({
  description: { type: String, required: true },
  unitPrice: { type: Number },
  quantity: { type: Number},
  total: { type: Number },
});

// Define the main invoice interface for TypeScript
export interface IInvoice extends Document {
  fileId: string;
  fileName: string;
  vendor: {
    name: string;
    address?: string;
    taxId?: string;
  };
  invoice: {
    number: string;
    date: string;
    currency?: string;
    subtotal?: number;
    taxPercent?: number;
    total?: number;
    poNumber?: string;
    poDate?: string;
    lineItems: Array<typeof LineItemSchema.obj>;
  };
}

// Define the main invoice schema for MongoDB
const InvoiceSchema: Schema = new Schema(
  {
    fileId: { type: String, required: true, unique: true },
    fileName: { type: String, required: true },
    vendor: {
      name: { type: String, required: true },
      address: { type: String },
      taxId: { type: String },
    },
    invoice: {
      number: { type: String, required: true },
      date: { type: String, required: true },
      currency: { type: String },
      subtotal: { type: Number },
      taxPercent: { type: Number },
      total: { type: Number },
      poNumber: { type: String },
      poDate: { type: String },
      lineItems: [LineItemSchema],
    },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt fields
);

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);