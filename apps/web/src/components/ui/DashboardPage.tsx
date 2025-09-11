'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { default as nextDynamic } from 'next/dynamic';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PdfUploader } from '@/components/ui/PdfUploader';
import { InvoiceForm } from '@/components/ui/InvoiceForm';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type InvoiceData } from '@/lib/types';

const PdfViewer = nextDynamic(() => import('@/components/ui/PdfViewer').then((mod) => mod.PdfViewer), { 
    ssr: false, 
    loading: () => <p className="text-center">Loading PDF viewer...</p> 
});

type AIModel = 'gemini' | 'groq';

export default function DashboardPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [extractedData, setExtractedData] = useState<InvoiceData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<AIModel>('groq');
  
  const searchParams = useSearchParams();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const editId = searchParams.get('edit');
    if (editId) {
      const fetchInvoiceForEdit = async () => {
        setIsLoading(true);
        try {
          // IMPORTANT: Use the production URL environment variable for deployment
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
          const response = await fetch(`${apiUrl}/api/invoices/${editId}`);
          if (!response.ok) throw new Error('Failed to fetch invoice for editing.');
          const data = await response.json();
          setExtractedData(data);
          toast.info('Loaded invoice for editing.');
        } catch (err: any) {
          toast.error(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchInvoiceForEdit();
    }
  }, [searchParams, isClient]);

  const handleExtract = async () => {
    if (!selectedFile) { toast.error('Please upload a PDF file first.'); return; }
    setIsLoading(true);
    setError(null);
    setExtractedData(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const uploadFormData = new FormData();
      uploadFormData.append('pdf', selectedFile);
      const uploadResponse = await fetch(`${apiUrl}/api/invoices/upload`, { method: 'POST', body: uploadFormData });
      if (!uploadResponse.ok) throw new Error('Failed to upload file.');
      const uploadResult = await uploadResponse.json();
      const { fileId } = uploadResult;
      toast.info('File uploaded. Starting AI extraction...');
      const extractResponse = await fetch(`${apiUrl}/api/invoices/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId: fileId, model: selectedModel }),
      });
      if (!extractResponse.ok) {
        const errorData = await extractResponse.json();
        throw new Error(errorData.error || 'Failed to extract data.');
      }
      const data = await extractResponse.json();
      setExtractedData({ ...data, fileId: fileId, fileName: selectedFile.name });
      toast.success('Data extracted successfully!');
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!extractedData) { toast.error('No data to save.'); return; }
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const isUpdating = extractedData._id;
    const url = isUpdating ? `${apiUrl}/api/invoices/${extractedData._id}` : `${apiUrl}/api/invoices`;
    const method = isUpdating ? 'PUT' : 'POST';
    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(extractedData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save invoice');
      }
      toast.success(`Invoice ${isUpdating ? 'updated' : 'saved'} successfully!`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-2rem)]">
        <Card className="flex flex-col">
           <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>PDF Viewer</span>
              <Link href="/invoices" className="text-sm font-medium text-blue-500 hover:underline">
                View All Invoices
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col">
            <PdfUploader onFileSelect={setSelectedFile} />
            <div className="mt-4 flex-grow border rounded-md overflow-hidden">
              {selectedFile ? <PdfViewer file={selectedFile} /> : <div className="flex items-center justify-center h-full text-gray-500">Please upload a PDF to view it here.</div>}
            </div>
          </CardContent>
        </Card>
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Extracted Data</CardTitle>
            <div className="flex items-center gap-2">
              <Select onValueChange={(value: AIModel) => setSelectedModel(value)} defaultValue={selectedModel}>
                <SelectTrigger className="w-[120px]"><SelectValue placeholder="Select Model" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="groq">Groq (Fast)</SelectItem>
                  <SelectItem value="gemini">Gemini</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleExtract} disabled={!selectedFile || isLoading}>
                {isLoading ? 'Extracting...' : 'Extract with AI'}
              </Button>
              <Button onClick={handleSave} disabled={!extractedData}>Save</Button>
            </div>
          </CardHeader>
          <CardContent className="flex-grow overflow-auto">
            {isLoading && <div className="text-center">Processing...</div>}
            {error && <div className="text-red-500 text-center">{error}</div>}
            {extractedData && <InvoiceForm data={extractedData} setData={setExtractedData} />}
            {!isLoading && !error && !extractedData && <div className="flex items-center justify-center h-full text-gray-500">Click "Extract with AI" to see the results.</div>}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}