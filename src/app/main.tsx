import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import '@/index.css'
import { ToastProvider } from '@/presentation/components/ui/Toast'
import { AuthProvider } from '@/presentation/hooks/useAuth'
import { deps } from './container'
import { DepsProvider } from './DepsProvider'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DepsProvider deps={deps}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </DepsProvider>
  </StrictMode>,
)
