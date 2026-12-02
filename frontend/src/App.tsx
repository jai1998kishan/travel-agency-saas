import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { queryClient } from '@/shared/lib/queryClient'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { ThemeProvider } from '@/shared/components/ThemeProvider'
import { router } from '@/shared/router'

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
