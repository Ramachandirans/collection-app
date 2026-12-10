import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { AppProviders } from './app/providers'

export default function AppShell() {
  return (
    <AppProviders>
      <Suspense fallback={<div className="app-loading">Loading…</div>}>
        <RouterProvider router={router} />
      </Suspense>
    </AppProviders>
  )
}
