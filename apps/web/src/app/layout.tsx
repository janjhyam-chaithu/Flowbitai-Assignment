import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/sonner'; // <-- Import

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Flowbit Assignment',
  description: 'PDF Invoice Extractor',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster /> {/* <-- Add this component here */}
      </body>
    </html>
  );
}