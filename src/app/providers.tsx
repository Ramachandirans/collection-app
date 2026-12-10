import type { ReactNode } from 'react'
import { AuthProvider } from '../features/auth/AuthContext'
import { CollectionProvider } from '../features/collections/CollectionContext'

export function AppProviders({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <AuthProvider>
      <CollectionProvider>{children}</CollectionProvider>
    </AuthProvider>
  )
}
