import Button from './common/Button'

interface TopBarProps {
  onLogout: () => void
}

function TopBar({ onLogout }: Readonly<TopBarProps>) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#top" aria-label="RouteLedger home">
          <span className="brand-mark" aria-hidden="true">
            R
          </span>
          <strong>RouteLedger</strong>
        </a>
        <div className="topbar-tools">
          <Button variant="outline" size="sm" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}

export default TopBar
