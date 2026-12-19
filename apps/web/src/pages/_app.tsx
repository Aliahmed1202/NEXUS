import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { CommandLayout } from '../components/layout/CommandLayout';
import '../styles/globals.css';

export default function NexusApp({ Component, pageProps }: AppProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const router = useRouter();
  const isLogin = router.pathname === '/login';

  return (
    <QueryClientProvider client={queryClient}>
      {isLogin ? (
        <Component {...pageProps} />
      ) : (
        <CommandLayout>
          <Component {...pageProps} />
        </CommandLayout>
      )}
    </QueryClientProvider>
  );
}
