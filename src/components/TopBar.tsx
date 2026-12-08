import type { Role } from '../types/collection'
import Button from './common/Button'
import Checkbox from './common/Checkbox'

interface TopBarProps {
  role: Role
  onRoleChange: (role: Role) => void
  soloMode: boolean
  onSoloModeChange: (enabled: boolean) => void
  mobileNavigationOpen: boolean
  onMobileNavigationToggle: () => void
}

function TopBar({ role, onRoleChange, soloMode, onSoloModeChange, mobileNavigationOpen, onMobileNavigationToggle }: Readonly<TopBarProps>) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Button
          variant="ghost"
          size="sm"
          className="mobile-menu-toggle"
          aria-label={mobileNavigationOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNavigationOpen}
          aria-controls="workspace-navigation"
          onClick={onMobileNavigationToggle}
        >
          <span aria-hidden="true">{mobileNavigationOpen ? '×' : '☰'}</span>
        </Button>
        <a className="brand" href="#top" aria-label="RouteLedger home">
          <span className="brand-mark" aria-hidden="true">R</span>
        </a>
        <div className="topbar-tools">
          {role === 'admin' && <Checkbox
            className="solo-mode-toggle"
            label="Solo mode"
            checked={soloMode}
            onChange={(event) => onSoloModeChange(event.target.checked)}
          />}
          <fieldset className="role-switch">
            <legend className="visually-hidden">Choose view</legend>
            <Button
              variant={role === 'agent' ? 'primary' : 'ghost'}
              size="sm"
              className="role-option"
              aria-pressed={role === 'agent'}
              onClick={() => onRoleChange('agent')}
            >
              Agent View
            </Button>
            <Button
              variant={role === 'admin' ? 'primary' : 'ghost'}
              size="sm"
              className="role-option"
              aria-pressed={role === 'admin'}
              onClick={() => onRoleChange('admin')}
            >
              Admin View
            </Button>
          </fieldset>
        </div>
      </div>
    </header>
  )
}

export default TopBar