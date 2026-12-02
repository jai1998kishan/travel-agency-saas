import { lazy, Suspense } from 'react'
import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { ApplicationShell } from '@/shared/components/ApplicationShell'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { queryClient } from '@/shared/lib/queryClient'

const DevelopmentTools = import.meta.env.DEV
  ? lazy(() => import('@/shared/components/DevelopmentTools'))
  : null

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      {DevelopmentTools && (
        <Suspense fallback={null}>
          <DevelopmentTools />
        </Suspense>
      )}
    </>
  ),
  errorComponent: () => <ErrorState title='Application error' />,
  pendingComponent: () => <LoadingState label='Loading workspace' />,
})

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ApplicationShell,
})

const routeTree = rootRoute.addChildren([homeRoute])

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultNotFoundComponent: () => (
    <ErrorState title='Page not found' message='The requested page does not exist.' />
  ),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
