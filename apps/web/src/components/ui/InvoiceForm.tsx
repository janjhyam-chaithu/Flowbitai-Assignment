'use client';

import { type InvoiceData, type LineItem } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from './button';
import { Trash2, PlusCircle } from 'lucide-react';

interface InvoiceFormProps {
  data: InvoiceData;
  setData: (data: InvoiceData) => void;
}

export function InvoiceForm({ data, setData }: InvoiceFormProps) {
  const handleChange = (section: 'vendor' | 'invoice', field: string, value: string | number) => {
    setData({ ...data, [section]: { ...data[section], [field]: value } });
  };

  const handleLineItemChange = (index: number, field: keyof Omit<LineItem, '_id'>, value: string | number) => {
    const updatedLineItems = [...data.invoice.lineItems];
    const itemToUpdate = { ...updatedLineItems[index], [field]: value };
    updatedLineItems[index] = itemToUpdate;
    setData({ ...data, invoice: { ...data.invoice, lineItems: updatedLineItems } });
  };

  const handleAddLineItem = () => {
    const newLineItem: LineItem = { description: '', quantity: 1, unitPrice: 0, total: 0 };
    const updatedLineItems = [...data.invoice.lineItems, newLineItem];
    setData({ ...data, invoice: { ...data.invoice, lineItems: updatedLineItems } });
  };

  const handleRemoveLineItem = (index: number) => {
    const updatedLineItems = data.invoice.lineItems.filter((_, i) => i !== index);
    setData({ ...data, invoice: { ...data.invoice, lineItems: updatedLineItems } });
  };

  if (!data) return null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Vendor</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div><Label htmlFor="vendorName">Name</Label><Input id="vendorName" value={data.vendor?.name ?? ''} onChange={(e) => handleChange('vendor', 'name', e.target.value)} /></div>
          <div><Label htmlFor="vendorAddress">Address</Label><Input id="vendorAddress" value={data.vendor?.address ?? ''} onChange={(e) => handleChange('vendor', 'address', e.target.value)} /></div>
          <div><Label htmlFor="vendorTaxId">Tax ID</Label><Input id="vendorTaxId" value={data.vendor?.taxId ?? ''} onChange={(e) => handleChange('vendor', 'taxId', e.target.value)} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Invoice Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div><Label htmlFor="invoiceNumber">Invoice Number</Label><Input id="invoiceNumber" value={data.invoice?.number ?? ''} onChange={(e) => handleChange('invoice', 'number', e.target.value)} /></div>
          <div><Label htmlFor="invoiceDate">Invoice Date</Label><Input id="invoiceDate" value={data.invoice?.date ?? ''} onChange={(e) => handleChange('invoice', 'date', e.target.value)} /></div>
          <div><Label htmlFor="poNumber">PO Number</Label><Input id="poNumber" value={data.invoice?.poNumber ?? ''} onChange={(e) => handleChange('invoice', 'poNumber', e.target.value)} /></div>
          <div><Label htmlFor="currency">Currency</Label><Input id="currency" value={data.invoice?.currency ?? ''} onChange={(e) => handleChange('invoice', 'currency', e.target.value)} /></div>
          <div><Label htmlFor="subtotal">Subtotal</Label><Input id="subtotal" type="number" value={data.invoice?.subtotal ?? 0} onChange={(e) => handleChange('invoice', 'subtotal', parseFloat(e.target.value))} /></div>
          <div><Label htmlFor="taxPercent">Tax %</Label><Input id="taxPercent" type="number" value={data.invoice?.taxPercent ?? 0} onChange={(e) => handleChange('invoice', 'taxPercent', parseFloat(e.target.value))} /></div>
          <div className="col-span-2"><Label htmlFor="invoiceTotal">Total Amount</Label><Input id="invoiceTotal" type="number" value={data.invoice?.total ?? 0} onChange={(e) => handleChange('invoice', 'total', parseFloat(e.target.value))} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Line Items</CardTitle></CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[55%]">Description</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.invoice.lineItems.map((item, index) => (
                <TableRow key={index}>
                  <TableCell><Input value={item.description} onChange={(e) => handleLineItemChange(index, 'description', e.target.value)} /></TableCell>
                  <TableCell><Input type="number" value={item.quantity ?? ''} onChange={(e) => handleLineItemChange(index, 'quantity', parseFloat(e.target.value))} /></TableCell>
                  <TableCell><Input type="number" value={item.unitPrice ?? ''} onChange={(e) => handleLineItemChange(index, 'unitPrice', parseFloat(e.target.value))} /></TableCell>
                  <TableCell><Input type="number" value={item.total ?? ''} onChange={(e) => handleLineItemChange(index, 'total', parseFloat(e.target.value))} /></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveLineItem(index)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button onClick={handleAddLineItem} variant="outline" size="sm" className="mt-4">
            <PlusCircle className="h-4 w-4 mr-2" /> Add Line
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}