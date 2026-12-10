import { useEffect } from 'react'

export interface WorkspaceNavigationItem {
  id: string
  label: string
}

export interface WorkspaceNavigationGroup {
  label: string
  items: WorkspaceNavigationItem[]
}

interface WorkspaceNavigationProps {
  groups: WorkspaceNavigationGroup[]
  activeItem: string
  scope: string
  mobileOpen: boolean
  onSelect: (id: string) => void
  onClose: () => void
  label: string
}

function WorkspaceNavigation({
  groups,
  activeItem,
  scope,
  mobileOpen,
  onSelect,
  onClose,
  label,
}: Readonly<WorkspaceNavigationProps>) {
  useEffect(() => {
    if (!mobileOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen, onClose])

  return (
    <>
      {mobileOpen && (
        <button
          className="workspace-navigation-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}
      <nav
        id="workspace-navigation"
        className={`workspace-navigation ${mobileOpen ? 'is-open' : ''}`}
        aria-label={label}
      >
        <div className="workspace-navigation-header">
          <span className="workspace-navigation-mark" aria-hidden="true">
            R
          </span>
          <strong>RouteLedger</strong>
        </div>
        <div className="workspace-navigation-list">
          {groups.map((group) => (
            <div className="workspace-navigation-group" key={group.label}>
              <span className="workspace-navigation-group-label">{group.label}</span>
              {group.items.map((item) => (
                <a
                  key={item.id}
                  href={`#${scope}/${item.id}`}
                  className={`workspace-navigation-item ${activeItem === item.id ? 'is-active' : ''}`}
                  aria-current={activeItem === item.id ? 'page' : undefined}
                  onClick={() => {
                    onSelect(item.id)
                    onClose()
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </div>
      </nav>
    </>
  )
}

export default WorkspaceNavigation
