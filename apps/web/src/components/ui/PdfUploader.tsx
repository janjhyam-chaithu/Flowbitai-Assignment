'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PdfUploaderProps {
  onFileSelect: (file: File) => void;
}

export function PdfUploader({ onFileSelect }: PdfUploaderProps) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="grid w-full max-w-sm items-center gap-1.5">
      <Label htmlFor="pdf-upload">Upload PDF</Label>
      <Input id="pdf-upload" type="file" accept=".pdf" onChange={handleFileChange} />
    </div>
  );
}