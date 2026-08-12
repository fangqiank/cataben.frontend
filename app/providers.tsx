'use client';

import { ClerkProvider, useAuth } from '@clerk/nextjs';
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { makeQueryClient } from '@/lib/queryClient';
import { setTokenGetter } from '@/lib/api/client';
import { Toaster } from '@/components/ui/sonner';

function TokenBridge() {
  const { getToken } = useAuth();
  useEffect(() => {
    setTokenGetter(() => getToken());
  }, [getToken]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => makeQueryClient());
  return (
    <ClerkProvider>
      <QueryClientProvider client={client}>
        <TokenBridge />
        {children}
        <Toaster />
      </QueryClientProvider>
    </ClerkProvider>
  );
}
