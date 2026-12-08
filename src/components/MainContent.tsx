import { useEffect, useState } from 'react'
import AdminView from '../features/admin/AdminView'
import AgentView from '../features/agent/AgentView'
import { AgentProfilePage, CustomerProfilePage } from '../features/profiles/ProfilePages'
import type { Agent, AgentCollectionMetrics, CollectionRecord, CustomerLedgerEntry, LoanLedgerEntry, PaymentCadence, Role, Route } from '../types/collection'
import WorkspaceNavigation from './WorkspaceNavigation'

type AdminSection = 'overview' | 'customers' | 'agents' | 'routes' | 'ledger'
type AgentSection = 'today' | 'customers' | 'history' | 'profile'

const adminSectionIds: AdminSection[] = ['overview', 'customers', 'agents', 'routes', 'ledger']
const agentSectionIds: AgentSection[] = ['today', 'customers', 'history', 'profile']

function sectionFromHash<T extends string>(scope: string, sections: readonly T[], fallback: T): T {
  const [hashScope, hashSection] = window.location.hash.slice(1).split('/')
  return hashScope === scope && sections.includes(hashSection as T) ? hashSection as T : fallback
}

const adminSections = [
  { label: 'WORKSPACE', items: [{ id: 'overview', label: 'Overview' }] },
  { label: 'MANAGEMENT', items: [
    { id: 'customers', label: 'Customers & loans' },
    { id: 'agents', label: 'Agents & performance' },
    { id: 'routes', label: 'Routes' },
    { id: 'ledger', label: 'Collection ledger' },
  ] },
]

const agentSections = [
  { label: 'FIELD WORK', items: [
    { id: 'today', label: "Today's collection" },
    { id: 'customers', label: 'My customers' },
    { id: 'history', label: 'Collection history' },
  ] },
  { label: 'ACCOUNT', items: [{ id: 'profile', label: 'My profile' }] },
]

interface MainContentProps {
  role: Role
  mobileNavigationOpen: boolean
  onMobileNavigationClose: () => void
  soloMode: boolean
  agent?: Agent
  agents: Agent[]
  routes: Route[]
  agentRoutes: Route[]
  customers: CustomerLedgerEntry[]
  agentCustomers: CustomerLedgerEntry[]
  collections: CollectionRecord[]
  routeNames: Record<string, string>
  settledAgents: Record<string, boolean>
  profileAgent?: Agent
  profileCustomer?: CustomerLedgerEntry
  agentMetrics: AgentCollectionMetrics
  onAgentPreferencesChange: (agentId: string, defaultRouteId: string, defaultCadence: PaymentCadence) => void
  onAgentProfile: (agent: Agent) => void
  onCustomerProfile: (customer: CustomerLedgerEntry) => void
  onBack: () => void
  onCollect: (customer: CustomerLedgerEntry, loanId?: string) => void
  onCloseLoan: (loan: LoanLedgerEntry) => void
  onLend: (customer: CustomerLedgerEntry) => void
  onReverse: (recordId: string) => void
  onSettlementChange: (agentId: string, checked: boolean) => void
  onAddAgent: () => void
  onAddCustomer: () => void
  onAddRoute: () => void
}

function MainContent({
  role,
  mobileNavigationOpen,
  onMobileNavigationClose,
  soloMode,
  agent,
  agents,
  routes,
  agentRoutes,
  customers,
  agentCustomers,
  collections,
  routeNames,
  settledAgents,
  profileAgent,
  profileCustomer,
  agentMetrics,
  onAgentPreferencesChange,
  onAgentProfile,
  onCustomerProfile,
  onBack,
  onCollect,
  onCloseLoan,
  onLend,
  onReverse,
  onSettlementChange,
  onAddAgent,
  onAddCustomer,
  onAddRoute,
}: Readonly<MainContentProps>) {
  const [adminSection, setAdminSection] = useState<AdminSection>(() => sectionFromHash('admin', adminSectionIds, 'overview'))
  const [agentSection, setAgentSection] = useState<AgentSection>(() => sectionFromHash('agent', agentSectionIds, 'today'))
  const [agentReturnSection, setAgentReturnSection] = useState<Exclude<AgentSection, 'profile'>>('today')
  const [profileReturnSection, setProfileReturnSection] = useState<Exclude<AgentSection, 'profile'>>('today')
  const inProfile = Boolean(profileAgent || profileCustomer)

  useEffect(() => {
    function syncSectionFromHash() {
      const [scope, section] = window.location.hash.slice(1).split('/')
      if (scope === 'admin' && adminSectionIds.includes(section as AdminSection)) {
        setAdminSection(section as AdminSection)
      }
      if (scope === 'agent' && agentSectionIds.includes(section as AgentSection)) {
        setAgentSection(section as AgentSection)
      }
    }
    window.addEventListener('hashchange', syncSectionFromHash)
    return () => window.removeEventListener('hashchange', syncSectionFromHash)
  }, [])

  useEffect(() => {
    const section = role === 'admin' ? adminSection : agentSection
    const nextHash = `#${role}/${section}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`)
    }
  }, [adminSection, agentSection, role])

  function openAgentProfile(target: Agent) {
    if (role === 'agent') {
      if (agentSection !== 'profile') setAgentReturnSection(agentSection)
      setAgentSection('profile')
    }
    onAgentProfile(target)
  }

  function openCustomerProfile(customer: CustomerLedgerEntry) {
    if (role === 'agent') {
      setProfileReturnSection(agentSection === 'profile' ? agentReturnSection : agentSection)
    }
    onCustomerProfile(customer)
  }

  function selectAgentSection(section: string) {
    const nextSection = section as AgentSection
    if (nextSection === 'profile' && agent) {
      openAgentProfile(agent)
      return
    }
    setAgentSection(nextSection)
    if (inProfile) onBack()
  }

  function backToWorkspace() {
    if (role === 'agent') {
      setAgentSection(profileCustomer ? profileReturnSection : agentReturnSection)
    }
    onBack()
  }

  const profileRoutes = role === 'agent'
    ? agentRoutes
    : routes.filter((route) => soloMode || profileAgent?.routeIds.includes(route.id))
  const profileCustomers = role === 'agent'
    ? agentCustomers
    : customers.filter((customer) => soloMode || profileAgent?.routeIds.includes(customer.routeId))

  return (
    <main className="app-main">
      <div className="workspace-layout">
        <WorkspaceNavigation
          groups={role === 'admin' ? adminSections : agentSections}
          activeItem={role === 'admin' ? adminSection : agentSection}
          scope={role}
          mobileOpen={mobileNavigationOpen}
          onSelect={role === 'admin'
            ? (section) => { setAdminSection(section as AdminSection); if (inProfile) onBack() }
            : selectAgentSection}
          onClose={onMobileNavigationClose}
          label={role === 'admin' ? 'Admin sections' : 'Agent sections'}
        />
        <div className="workspace-content">
          <div hidden={inProfile}>
            {role === 'admin' && (
              <AdminView
                activeSection={adminSection}
                agents={agents}
                routes={routes}
                customers={customers}
                collections={collections}
                routeNames={routeNames}
                soloMode={soloMode}
                soloAgent={agent ?? agents[0]}
                settledAgents={settledAgents}
                onSettlementChange={onSettlementChange}
                onAgentProfile={openAgentProfile}
                onCustomerProfile={openCustomerProfile}
                onReverse={onReverse}
                onAddAgent={onAddAgent}
                onAddCustomer={onAddCustomer}
                onAddRoute={onAddRoute}
              />
            )}
            {role === 'agent' && agent && (
              <AgentView
                activeSection={agentSection}
                agent={agent}
                customers={agentCustomers}
                collections={collections}
                routeNames={routeNames}
                routes={agentRoutes}
                soloMode={soloMode}
                onAgentProfile={() => openAgentProfile(agent)}
                onCustomerProfile={openCustomerProfile}
                onCollect={onCollect}
                onReverse={onReverse}
                onAddCustomer={onAddCustomer}
              />
            )}
          </div>
          {profileCustomer && (
            <CustomerProfilePage
              customer={profileCustomer}
              route={routes.find((route) => route.id === profileCustomer.routeId)}
              agent={agents.find((item) => item.id === profileCustomer.agentId)}
              records={collections}
              onBack={backToWorkspace}
              onCollect={(loan) => onCollect(profileCustomer, loan.id)}
              onCloseLoan={onCloseLoan}
              onLend={() => onLend(profileCustomer)}
            />
          )}
          {!profileCustomer && profileAgent && (
            <AgentProfilePage
              agent={profileAgent}
              routes={profileRoutes}
              customers={profileCustomers}
              records={collections}
              metrics={agentMetrics}
              canEditPreferences={role === 'agent'}
              onPreferencesChange={onAgentPreferencesChange}
              onBack={backToWorkspace}
              onCustomerProfile={openCustomerProfile}
            />
          )}
          {!inProfile && <footer className="page-footer"><span>RouteLedger</span><span>Local workspace · Sample data</span></footer>}
        </div>
      </div>
    </main>
  )
}

export default MainContent
