import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Button from '../components/common/Button'
import { useAuth } from '../features/auth/AuthContext'
import { CalendarDays, UsersRound, MapPin, ShieldCheck, LogOut, Menu } from 'lucide-react'

export default function AppLayout() {
  const { logout, role } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const superAdminVisible = role === 'super-admin'

  useEffect(() => {
    if (!menuOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const navItems = [
    { to: '/', label: 'Today', icon: CalendarDays },
    { to: '/customers', label: 'Customers & Loans', icon: UsersRound },
    { to: '/routes', label: 'Routes', icon: MapPin },
    ...(superAdminVisible ? [{ to: '/super-admin', label: 'Super Admin', icon: ShieldCheck }] : []),
  ]

  return (
    <div className="app-layout">
      <header className="mobile-app-header">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="sidebar-menu-button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu />
        </Button>
        <NavLink className="mobile-brand" to="/" aria-label="RouteLedger home">
          <span>R</span>
          <strong>RouteLedger</strong>
        </NavLink>
        <Button variant="outline" size="sm" onClick={logout}>
          Logout <LogOut size={15} aria-hidden="true" />
        </Button>
      </header>

      {menuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`app-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <NavLink className="sidebar-brand" to="/" onClick={() => setMenuOpen(false)}>
          <span>R</span>
          <strong>RouteLedger</strong>
        </NavLink>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `sidebar-nav-link ${isActive || (item.to === '/' && location.pathname === '/collections') ? 'is-active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                <span className="sidebar-nav-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="sidebar-footer">
          <Button variant="outline" fullWidth onClick={logout}>
            Logout <LogOut size={15} aria-hidden="true" />
          </Button>
        </div>
      </aside>

      <main className="app-main-content">
        <Outlet />
      </main>
    </div>
  )
}
