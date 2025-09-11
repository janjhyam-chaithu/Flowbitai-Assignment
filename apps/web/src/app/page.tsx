import { Suspense } from 'react';
import DashboardPage from '@/components/ui/DashboardPage';

// This is a Server Component that wraps our Client Component in Suspense
export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardPage />
    </Suspense>
  );
}