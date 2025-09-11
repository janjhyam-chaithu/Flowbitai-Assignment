export type LineItem = {
  description: string;
  unitPrice: number | null;
  quantity: number | null;
  total: number | null;
  _id?: string;
};

export type InvoiceData = {
  _id?: string;
  fileId: string;
  fileName: string;
  vendor: {
    name: string | null;
    address: string | null;
    taxId: string | null;
  };
  invoice: {
    number: string | null;
    date: string | null;
    currency: string | null;
    subtotal: number | null;
    taxPercent: number | null;
    total: number | null;
    poNumber: string | null;
    poDate: string | null;
    lineItems: LineItem[];
  };
  createdAt?: string;
  updatedAt?: string;
};