import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type AppRole = 'owner' | 'super-admin'

interface AuthState {
  isAuthenticated: boolean
  role: AppRole
  login: (mobile: string, pin: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [role, setRole] = useState<AppRole>('owner')

  const value = useMemo<AuthState>(
    () => ({
      isAuthenticated,
      role,
      login: (mobile, pin) => {
        if (!mobile.trim() || pin.length !== 4) return false
        setRole(mobile.trim().endsWith('9999') ? 'super-admin' : 'owner')
        setIsAuthenticated(true)
        return true
      },
      logout: () => {
        setIsAuthenticated(false)
        setRole('owner')
      },
    }),
    [isAuthenticated, role],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
