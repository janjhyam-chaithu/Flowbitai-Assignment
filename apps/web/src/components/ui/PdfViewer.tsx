'use client';

import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  file: File;
}

export function PdfViewer({ file }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1); // State for current page
  const [scale, setScale] = useState(1.5);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
    setPageNumber(1); // Reset to first page on new document load
  }

  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages || 1));

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex justify-center items-center p-2 bg-gray-100 dark:bg-gray-800 border-b">
        {/* Page Navigation */}
        <Button onClick={goToPrevPage} variant="outline" size="icon" disabled={pageNumber <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="mx-4 font-semibold text-sm">Page {pageNumber} of {numPages || '--'}</span>
        <Button onClick={goToNextPage} variant="outline" size="icon" disabled={pageNumber >= (numPages || 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-gray-300 mx-4"></div> {/* Separator */}
        
        {/* Zoom Controls */}
        <Button onClick={handleZoomOut} variant="outline" size="icon" disabled={scale <= 0.5}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="mx-4 font-semibold text-sm">{(scale * 100).toFixed(0)}%</span>
        <Button onClick={handleZoomIn} variant="outline" size="icon" disabled={scale >= 3.0}>
          <ZoomIn className="h-4 w-4" />
        </Button>
      </div>

      {/* PDF Display Area */}
      <div className="flex-grow overflow-auto">
        <Document file={file} onLoadSuccess={onDocumentLoadSuccess}>
          {/* We now only render the current page */}
          <Page
            key={`page_${pageNumber}`}
            pageNumber={pageNumber}
            scale={scale}
            className="flex justify-center"
          />
        </Document>
      </div>
    </div>
  );
}