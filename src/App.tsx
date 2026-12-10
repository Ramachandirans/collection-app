import { useMemo, useState } from 'react'
import MainContent from './components/MainContent'
import AgentEntryModal from './components/AgentEntryModal'
import CustomerEntryModal from './components/CustomerEntryModal'
import LoanEntryModal from './components/LoanEntryModal'
import PaymentModal from './components/PaymentModal'
import RouteEntryModal from './components/RouteEntryModal'
import TopBar from './components/TopBar'
import Button from './components/common/Button'
import Input from './components/common/Input'
import { mockAgents, mockCollections, mockCustomers, mockLoans, mockRoutes } from './data/mockCollections'
import { formatCurrency } from './utils/format'
import { deriveCustomerLedger, deriveLoanLedger, getAgentCollectionMetrics } from './utils/collectionMetrics'
import { calculateDueDate } from './utils/loans'
import type {
  Agent,
  AgentDraft,
  CollectionRecord,
  Customer,
  CustomerIntakeDraft,
  CustomerLedgerEntry,
  LoanDraft,
  LoanLedgerEntry,
  LoanPlan,
  PaymentMode,
  PaymentCadence,
  Role,
  Route,
} from './types/collection'
import './styles/app.css'

type EntryForm = 'agent' | 'customer' | 'route' | 'loan' | null
type Profile = { kind: 'agent'; id: string } | { kind: 'customer'; id: string } | null
let generatedId = 0

function createLocalId(prefix: string) {
  generatedId += 1
  return `${prefix}-${Date.now()}-${generatedId}`
}

function initialsFor(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loginMobile, setLoginMobile] = useState('')
  const [loginPin, setLoginPin] = useState('')
  const [role, setRole] = useState<Role>('agent')
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)
  const [soloMode, setSoloMode] = useState(true)
  const [agents, setAgents] = useState<Agent[]>(mockAgents)
  const [routes, setRoutes] = useState<Route[]>(mockRoutes)
  const [customerData, setCustomerData] = useState<Customer[]>(mockCustomers)
  const [loanData, setLoanData] = useState<LoanPlan[]>(mockLoans)
  const [selectedAgentId, setSelectedAgentId] = useState(mockAgents[0].id)
  const [collections, setCollections] = useState<CollectionRecord[]>(mockCollections)
  const [settledAgents, setSettledAgents] = useState<Record<string, boolean>>({})
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null)
  const [loanCustomerId, setLoanCustomerId] = useState<string | null>(null)
  const [entryForm, setEntryForm] = useState<EntryForm>(null)
  const [profile, setProfile] = useState<Profile>(null)

  const loanLedger = useMemo(() => deriveLoanLedger(loanData, collections), [loanData, collections])
  const customers = useMemo(
    () => deriveCustomerLedger(customerData, loanLedger, collections),
    [customerData, loanLedger, collections],
  )
  const selectedLoan = loanLedger.find((loan) => loan.id === selectedLoanId) ?? null
  const selectedCustomer = selectedLoan
    ? (customers.find((customer) => customer.id === selectedLoan.customerId) ?? null)
    : null
  const loanCustomer = loanCustomerId ? customerData.find((customer) => customer.id === loanCustomerId) : undefined
  const isSoloOperator = soloMode || agents.length === 1
  const selectedAgentBase = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0]
  const selectedAgent: Agent = isSoloOperator
    ? { ...selectedAgentBase, routeIds: routes.map((route) => route.id), defaultRouteId: routes[0]?.id }
    : selectedAgentBase
  const routeNames = Object.fromEntries(routes.map((route) => [route.id, route.name]))
  const profileAgent = profile?.kind === 'agent' ? agents.find((agent) => agent.id === profile.id) : undefined
  const profileCustomer =
    profile?.kind === 'customer' ? customers.find((customer) => customer.id === profile.id) : undefined
  const agentRoutes = isSoloOperator
    ? routes
    : routes.filter((route) => selectedAgent.routeIds.includes(route.id) && route.agentId === selectedAgent.id)
  const visibleAgentCustomers = isSoloOperator
    ? customers
    : customers.filter(
        (customer) => customer.agentId === selectedAgent.id && selectedAgent.routeIds.includes(customer.routeId),
      )
  const visibleAgentCustomerIds = new Set(visibleAgentCustomers.map((customer) => customer.id))
  const workspaceCollections = isSoloOperator
    ? collections
    : collections.filter(
        (record) => record.agentId === selectedAgent.id && visibleAgentCustomerIds.has(record.customerId),
      )

  function addAgent(draft: AgentDraft) {
    const id = createLocalId('agent')
    const routeId = draft.routeIds[0] ?? routes[0]?.id ?? ''
    if (!routeId) return
    const agent: Agent = {
      id,
      name: draft.name,
      phone: draft.phone,
      address: draft.address,
      initials: initialsFor(draft.name),
      territory: routes.find((route) => route.id === routeId)?.name ?? '',
      routeId,
      routeIds: [routeId],
      defaultRouteId: routeId,
      defaultCadence: 'Weekly',
      joiningDate: draft.joiningDate,
      active: draft.active,
      notes: draft.notes,
    }
    setAgents((current) => [
      ...current.map((existing) => {
        if (!existing.routeIds.includes(routeId)) return existing
        const routeIds = existing.routeIds.filter((assignedRouteId) => assignedRouteId !== routeId)
        return {
          ...existing,
          routeIds,
          routeId: routeIds[0] ?? existing.routeId,
          defaultRouteId: existing.defaultRouteId === routeId ? routeIds[0] : existing.defaultRouteId,
        }
      }),
      agent,
    ])
    setRoutes((current) => current.map((route) => (route.id === routeId ? { ...route, agentId: id } : route)))
    setSelectedAgentId(id)
    setEntryForm(null)
  }

  function addRoute(draft: { name: string; area: string; agentId: string }) {
    const id = createLocalId('route')
    const assignedAgentId = isSoloOperator ? selectedAgent.id : draft.agentId
    const route: Route = { id, name: draft.name, area: draft.area, agentId: assignedAgentId }
    setRoutes((current) => [...current, route])
    setAgents((current) =>
      current.map((agent) =>
        agent.id === assignedAgentId
          ? {
              ...agent,
              routeId: agent.routeId || id,
              routeIds: [...new Set([...agent.routeIds, id])],
              defaultRouteId: agent.defaultRouteId ?? id,
            }
          : agent,
      ),
    )
    setEntryForm(null)
  }

  function makeLoan(customer: Customer, draft: LoanDraft): LoanPlan {
    return {
      id: createLocalId('loan'),
      customerId: customer.id,
      agentId: role === 'agent' || isSoloOperator ? selectedAgent.id : customer.agentId,
      routeId: customer.routeId,
      ...draft,
      dueDate: calculateDueDate(draft.startDate, draft.durationDays),
      status: 'Active',
    }
  }

  function addCustomer(intake: CustomerIntakeDraft) {
    if (role === 'agent' && !agentRoutes.some((route) => route.id === intake.customer.routeId)) return
    const assignedAgentId = role === 'agent' || isSoloOperator ? selectedAgent.id : intake.customer.agentId
    const assignedRouteId =
      isSoloOperator && !routes.some((route) => route.id === intake.customer.routeId)
        ? selectedAgent.routeId
        : intake.customer.routeId
    const customer: Customer = {
      id: createLocalId('customer'),
      ...intake.customer,
      agentId: assignedAgentId,
      routeId: assignedRouteId,
    }
    const loan = makeLoan(customer, intake.loan)
    setCustomerData((current) => [customer, ...current])
    setLoanData((current) => [loan, ...current])
    setEntryForm(null)
  }

  function addLoanToCustomer(customerId: string, draft: LoanDraft) {
    const customer = customerData.find((item) => item.id === customerId)
    if (
      !customer ||
      (role === 'agent' &&
        (customer.agentId !== selectedAgent.id || !selectedAgent.routeIds.includes(customer.routeId)))
    )
      return
    setLoanData((current) => [makeLoan(customer, draft), ...current])
    setEntryForm(null)
    setLoanCustomerId(null)
  }

  function savePayment(payment: { amount: number; mode: PaymentMode; note: string }) {
    if (!selectedLoan || payment.amount <= 0 || payment.amount > selectedLoan.balance) return
    if (
      role === 'agent' &&
      (selectedLoan.agentId !== selectedAgent.id ||
        !selectedAgent.routeIds.includes(selectedLoan.routeId) ||
        !visibleAgentCustomerIds.has(selectedLoan.customerId))
    )
      return

    const collection: CollectionRecord = {
      id: createLocalId('collection'),
      loanId: selectedLoan.id,
      customerId: selectedLoan.customerId,
      agentId: role === 'agent' || isSoloOperator ? selectedAgent.id : selectedLoan.agentId,
      amount: payment.amount,
      mode: payment.mode,
      note: payment.note || undefined,
      collectedAt: new Date().toISOString(),
      state: 'active',
      statusAtCollection: selectedLoan.balance === payment.amount ? 'Paid' : 'Partial',
    }
    setCollections((current) => [collection, ...current])
    setSelectedLoanId(null)
  }

  function reverseCollection(recordId: string) {
    const record = collections.find((item) => item.id === recordId)
    if (!record || record.state !== 'active') return
    if (role === 'agent' && !workspaceCollections.some((item) => item.id === recordId)) return
    setCollections((current) =>
      current.map((record) =>
        record.id === recordId && record.state === 'active' ? { ...record, state: 'reversed' } : record,
      ),
    )
    const loan = loanLedger.find((item) => item.id === record.loanId)
    if (loan?.status === 'Closed') {
      const collectedAfterReversal = collections
        .filter((item) => item.loanId === loan.id && item.id !== recordId && item.state === 'active')
        .reduce((sum, item) => sum + item.amount, 0)
      if (collectedAfterReversal < loan.principal) {
        setLoanData((current) =>
          current.map((item) => (item.id === loan.id ? { ...item, status: 'Active', closedAt: undefined } : item)),
        )
      }
    }
  }

  function toggleSettlement(agentId: string, checked: boolean) {
    setSettledAgents((current) => ({ ...current, [agentId]: checked }))
  }

  function closeLoan(loan: LoanLedgerEntry) {
    if (loan.balance !== 0 || loan.status !== 'Active') return
    setLoanData((current) =>
      current.map((item) =>
        item.id === loan.id ? { ...item, status: 'Closed', closedAt: new Date().toISOString() } : item,
      ),
    )
  }

  function collectFromCustomer(customer: CustomerLedgerEntry, loanId?: string) {
    const loan =
      customer.loans.find((item) => item.id === loanId) ??
      customer.loans.find((item) => item.status === 'Active' && item.balance > 0)
    if (loan) {
      setProfile(null)
      setSelectedLoanId(loan.id)
    }
  }

  function lendToCustomer(customerId: string) {
    setLoanCustomerId(customerId)
    setEntryForm('loan')
  }

  function updateAgentPreferences(agentId: string, defaultRouteId: string, defaultCadence: PaymentCadence) {
    const agent = agents.find((item) => item.id === agentId)
    const routeIsAssigned =
      agent?.routeIds.includes(defaultRouteId) &&
      routes.some((route) => route.id === defaultRouteId && route.agentId === agentId)
    if (!agent || !routeIsAssigned || !defaultCadence) return
    setAgents((current) =>
      current.map((item) => (item.id === agentId ? { ...item, defaultRouteId, defaultCadence } : item)),
    )
  }

  if (!isAuthenticated) {
    return (
      <main className="simple-login-page">
        <section className="simple-login-card" aria-labelledby="login-title">
          <div className="login-brand">
            <span>R</span>
            <div>
              <strong>RouteLedger</strong>
              <small>Owner workspace</small>
            </div>
          </div>
          <div className="login-heading">
            <p className="eyebrow">OWNER LOGIN</p>
            <h1 id="login-title">Good to see you</h1>
            <p>Sign in to continue.</p>
          </div>
          <form
            className="login-form"
            onSubmit={(event) => {
              event.preventDefault()
              if (loginMobile.trim() && loginPin.length === 4) setIsAuthenticated(true)
            }}
          >
            <Input
              id="login-mobile"
              label="Mobile Number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="98765 43210"
              value={loginMobile}
              onChange={(event) => setLoginMobile(event.target.value)}
              required
            />
            <Input
              id="login-pin"
              label="4-Digit PIN / Password"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              maxLength={4}
              placeholder="••••"
              value={loginPin}
              onChange={(event) => setLoginPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              required
            />
            <Button type="submit" size="lg" fullWidth disabled={!loginMobile.trim() || loginPin.length !== 4}>
              Sign In
            </Button>
          </form>
          <button
            type="button"
            className="demo-link"
            onClick={() => {
              setLoginMobile('98765 10234')
              setLoginPin('1234')
            }}
          >
            Fill Demo Credentials
          </button>
          <p className="request-access">
            Need an account?{' '}
            <button
              type="button"
              onClick={() => window.alert('Access request saved. Your administrator will contact you.')}
            >
              Request Access
            </button>
          </p>
        </section>
      </main>
    )
  }

  return (
    <div className="app-frame">
      <TopBar onLogout={() => setIsAuthenticated(false)} />
      <MainContent
        role={role}
        mobileNavigationOpen={mobileNavigationOpen}
        onMobileNavigationClose={() => setMobileNavigationOpen(false)}
        soloMode={isSoloOperator}
        agent={selectedAgent}
        agents={agents}
        routes={routes}
        agentRoutes={agentRoutes}
        customers={customers}
        agentCustomers={visibleAgentCustomers}
        collections={workspaceCollections}
        routeNames={routeNames}
        settledAgents={settledAgents}
        profileAgent={profileAgent}
        profileCustomer={profileCustomer}
        agentMetrics={getAgentCollectionMetrics(profileAgent?.id ?? selectedAgent.id, workspaceCollections)}
        onAgentPreferencesChange={updateAgentPreferences}
        onAddAgent={() => setEntryForm('agent')}
        onAddCustomer={() => setEntryForm('customer')}
        onAddRoute={() => setEntryForm('route')}
        onAgentProfile={(agent) => setProfile({ kind: 'agent', id: agent.id })}
        onCustomerProfile={(customer) => setProfile({ kind: 'customer', id: customer.id })}
        onBack={() => setProfile(null)}
        onCollect={collectFromCustomer}
        onCloseLoan={closeLoan}
        onLend={(customer) => lendToCustomer(customer.id)}
        onReverse={reverseCollection}
        onSettlementChange={toggleSettlement}
      />
      {selectedCustomer && selectedLoan && (
        <PaymentModal
          key={selectedLoan.id}
          customer={selectedCustomer}
          loan={selectedLoan}
          routeName={routeNames[selectedCustomer.routeId] ?? 'Route pending'}
          onClose={() => setSelectedLoanId(null)}
          onSave={savePayment}
          formatAmount={formatCurrency}
        />
      )}
      {entryForm === 'agent' && role === 'admin' && (
        <AgentEntryModal
          routes={routes}
          defaultRouteId={selectedAgent.routeId}
          onClose={() => setEntryForm(null)}
          onSave={addAgent}
        />
      )}
      {entryForm === 'customer' && (
        <CustomerEntryModal
          agents={role === 'admin' && !isSoloOperator ? agents : [selectedAgent]}
          routes={role === 'admin' && !isSoloOperator ? routes : agentRoutes}
          defaultAgentId={selectedAgent.id}
          defaultRouteId={selectedAgent.defaultRouteId ?? selectedAgent.routeId}
          defaultCadence={selectedAgent.defaultCadence ?? 'Weekly'}
          soloMode={isSoloOperator || role === 'agent'}
          onClose={() => setEntryForm(null)}
          onSave={addCustomer}
        />
      )}
      {entryForm === 'route' && role === 'admin' && (
        <RouteEntryModal
          agents={agents}
          defaultAgentId={selectedAgent.id}
          soloMode={isSoloOperator}
          onClose={() => setEntryForm(null)}
          onSave={addRoute}
        />
      )}
      {entryForm === 'loan' && loanCustomerId && loanCustomer && (
        <LoanEntryModal
          customer={loanCustomer}
          defaultCadence={agents.find((agent) => agent.id === loanCustomer.agentId)?.defaultCadence ?? 'Weekly'}
          onClose={() => {
            setEntryForm(null)
            setLoanCustomerId(null)
          }}
          onSave={(loan) => addLoanToCustomer(loanCustomerId, loan)}
        />
      )}
    </div>
  )
}

export default App
