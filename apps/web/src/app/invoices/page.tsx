'use client';

import { useEffect, useState, useCallback } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { type InvoiceData } from '@/lib/types';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const url = searchTerm ? `${apiUrl}/api/invoices?q=${searchTerm}` : `${apiUrl}/api/invoices`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch invoices');
      const data = await response.json();
      setInvoices(data);
    } catch (error) {
      toast.error('Failed to fetch invoices.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, apiUrl]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    try {
      const response = await fetch(`${apiUrl}/api/invoices/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete invoice');
      toast.success('Invoice deleted successfully!');
      fetchInvoices();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unknown error occurred.');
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