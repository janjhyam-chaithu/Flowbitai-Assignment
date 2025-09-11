'use client';

import { type InvoiceData } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function InvoicesPage() {
  //const [invoices, setInvoices] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchInvoices = async () => {
    // We moved the logic into a memoized function
    // to be able to call it from multiple places (useEffect, handleDelete)
    setLoading(true);
    try {
      const url = searchTerm 
        ? `http://localhost:8000/api/invoices?q=${searchTerm}`
        : 'http://localhost:8000/api/invoices';

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch invoices');
      const data = await response.json();
      setInvoices(data);
    } catch (error) {
      toast.error('Failed to fetch invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      fetchInvoices();
    }, 500);
    return () => clearTimeout(debounceTimeout);
  }, [searchTerm]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    try {
      const response = await fetch(`http://localhost:8000/api/invoices/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete invoice');
      toast.success('Invoice deleted successfully!');
      // Refresh the list after deleting
      fetchInvoices();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 dark:bg-gray-900 p-8">
      <div className="container mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Saved Invoices</span>
              <Link href="/" className="text-sm font-medium text-blue-500 hover:underline">Back to Uploader</Link>
            </CardTitle>
            <div className="mt-4">
              <Input 
                placeholder="Search by vendor or invoice #"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? <p>Loading invoices...</p> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor Name</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Date Saved</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.length > 0 ? invoices.map((invoice) => (
                    <TableRow key={invoice._id}>
                      <TableCell>{invoice.vendor.name}</TableCell>
                      <TableCell>{invoice.invoice.number}</TableCell>
                      <TableCell>{invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell className="text-right">{invoice.invoice.total}</TableCell>
                      <TableCell className="flex justify-center gap-2">
                        <Link href={`/?edit=${invoice._id}`} passHref>
                          <Button variant="outline" size="sm">Edit</Button>
                        </Link>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(invoice._id!)}>Delete</Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">No invoices found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}