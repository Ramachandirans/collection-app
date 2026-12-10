import { lazy, Suspense, useMemo, useState } from 'react'
import CollectionHistory from '../../components/CollectionHistory'
import CustomerCollectionCard from '../../components/CustomerCollectionCard'
import Button from '../../components/common/Button'
import Checkbox from '../../components/common/Checkbox'
import Input from '../../components/common/Input'
import Pagination, { ITEMS_PER_PAGE } from '../../components/common/Pagination'
import Select from '../../components/common/Select'
import StatusFilters from '../../components/StatusFilters'
import type {
  Agent,
  CollectionRecord,
  CustomerLedgerEntry,
  CustomerStatusFilter,
  FinancialRange,
  LoanStatusFilter,
  PaymentCadence,
  Route,
} from '../../types/collection'
import { formatCurrency, formatDate } from '../../utils/format'
import { getAgentRanking, getCustomerRanking } from '../../utils/collectionMetrics'

const AgentComparisonChart = lazy(() =>
  import('../../components/CollectionCharts').then((charts) => ({ default: charts.AgentComparisonChart })),
)
const CollectionTrendChart = lazy(() =>
  import('../../components/CollectionCharts').then((charts) => ({ default: charts.CollectionTrendChart })),
)

interface AdminViewProps {
  activeSection: 'overview' | 'customers' | 'agents' | 'routes' | 'ledger'
  agents: Agent[]
  routes: Route[]
  customers: CustomerLedgerEntry[]
  collections: CollectionRecord[]
  routeNames: Record<string, string>
  soloMode: boolean
  soloAgent: Agent
  settledAgents: Record<string, boolean>
  onSettlementChange: (agentId: string, checked: boolean) => void
  onAgentProfile: (agent: Agent) => void
  onCustomerProfile: (customer: CustomerLedgerEntry) => void
  onReverse: (recordId: string) => void
  onAddAgent: () => void
  onAddCustomer: () => void
  onAddRoute: () => void
}

function localDateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function financialBounds(range: FinancialRange, customStart: string, customEnd: string) {
  if (range === 'custom') return { start: customStart, end: customEnd }
  if (range === 'all') return { start: '', end: '' }
  const endDate = new Date(`${todayKey}T12:00:00`)
  let startDate = new Date(endDate)
  if (range === 'weekly') startDate.setDate(startDate.getDate() - 6)
  if (range === 'monthly') startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1, 12)
  if (range === 'yearly') startDate = new Date(endDate.getFullYear(), 0, 1, 12)
  return { start: localDateKey(startDate), end: todayKey }
}

const today = new Date()
const todayKey = localDateKey(today)
const todayLabel = formatDate(today)

function SoloProgressSummary({ agent, collections }: Readonly<{ agent: Agent; collections: CollectionRecord[] }>) {
  const date = new Date(`${todayKey}T12:00:00`)
  const currentStart = new Date(date)
  currentStart.setDate(currentStart.getDate() - 6)
  const previousStart = new Date(date)
  previousStart.setDate(previousStart.getDate() - 13)
  const previousEnd = new Date(date)
  previousEnd.setDate(previousEnd.getDate() - 7)
  const currentStartKey = localDateKey(currentStart)
  const previousStartKey = localDateKey(previousStart)
  const previousEndKey = localDateKey(previousEnd)
  const active = collections.filter((record) => record.agentId === agent.id && record.state === 'active')
  const currentRecords = active.filter(
    (record) => record.collectedAt.slice(0, 10) >= currentStartKey && record.collectedAt.slice(0, 10) <= todayKey,
  )
  const previousTotal = active
    .filter(
      (record) =>
        record.collectedAt.slice(0, 10) >= previousStartKey && record.collectedAt.slice(0, 10) <= previousEndKey,
    )
    .reduce((sum, record) => sum + record.amount, 0)
  const currentTotal = currentRecords.reduce((sum, record) => sum + record.amount, 0)
  const cash = currentRecords.filter((record) => record.mode === 'Cash').reduce((sum, record) => sum + record.amount, 0)
  const upi = currentRecords.filter((record) => record.mode === 'UPI').reduce((sum, record) => sum + record.amount, 0)
  const goal = 10000
  const progress = Math.min(100, Math.round((currentTotal / goal) * 100))

  return (
    <section className="solo-progress" aria-labelledby="solo-progress-title">
      <div className="solo-progress-heading">
        <div>
          <p className="eyebrow">COLLECTION PROGRESS & GOAL</p>
          <h2 id="solo-progress-title">{agent.name}'s collection week</h2>
          <p>Last 7 days compared with the previous 7-day period.</p>
        </div>
        <span className="solo-operator-tag">SOLO OPERATOR</span>
      </div>
      <div className="solo-goal-main">
        <div className="solo-goal-values">
          <strong className="numeric">{formatCurrency(currentTotal)}</strong>
          <span>of {formatCurrency(goal)} weekly goal</span>
        </div>
        <span className="solo-goal-percent numeric">{progress}%</span>
      </div>
      <progress className="solo-progress-track" aria-label="Weekly collection goal" value={progress} max="100" />
      <div className="solo-progress-metrics">
        <div>
          <span className="cash-dot" />
          <span>Cash</span>
          <strong className="numeric">{formatCurrency(cash)}</strong>
        </div>
        <div>
          <span className="upi-dot" />
          <span>UPI</span>
          <strong className="numeric">{formatCurrency(upi)}</strong>
        </div>
        <div>
          <span className="entry-count-dot" />
          <span>Active entries</span>
          <strong className="numeric">{currentRecords.length}</strong>
        </div>
        <div className="previous-period">
          <span>PREVIOUS 7 DAYS</span>
          <strong className="numeric">{formatCurrency(previousTotal)}</strong>
          <small>
            {currentTotal >= previousTotal ? 'Up' : 'Down'} {formatCurrency(Math.abs(currentTotal - previousTotal))} vs.
            prior period
          </small>
        </div>
      </div>
    </section>
  )
}

function AdminView({
  activeSection,
  agents,
  routes,
  customers,
  collections,
  routeNames,
  soloMode,
  soloAgent,
  settledAgents,
  onSettlementChange,
  onAgentProfile,
  onCustomerProfile,
  onReverse,
  onAddAgent,
  onAddCustomer,
  onAddRoute,
}: Readonly<AdminViewProps>) {
  const [filter, setFilter] = useState<CustomerStatusFilter>('All')
  const [agentFilter, setAgentFilter] = useState('all')
  const [customerRankSort, setCustomerRankSort] = useState('score')
  const [agentRouteFilter, setAgentRouteFilter] = useState('all')
  const [agentSearch, setAgentSearch] = useState('')
  const [customerRouteFilter, setCustomerRouteFilter] = useState('all')
  const [customerSearch, setCustomerSearch] = useState('')
  const [cadenceFilter, setCadenceFilter] = useState<'All' | PaymentCadence>('All')
  const [loanStatusFilter, setLoanStatusFilter] = useState<LoanStatusFilter>('All')
  const [financialRange, setFinancialRange] = useState<FinancialRange>('all')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [agentPage, setAgentPage] = useState(1)
  const [customerPage, setCustomerPage] = useState(1)
  const [customerRankPage, setCustomerRankPage] = useState(1)
  const isSoloOperator = soloMode || agents.length === 1
  const todaysCollections = collections.filter(
    (record) => record.state === 'active' && record.collectedAt.slice(0, 10) === todayKey,
  )
  const allLoans = customers.flatMap((customer) => customer.loans)
  const bounds = financialBounds(financialRange, customStart, customEnd)
  const isWithinRange = (date: string) => (!bounds.start || date >= bounds.start) && (!bounds.end || date <= bounds.end)
  const rangeLoans = allLoans.filter((loan) => isWithinRange(loan.startDate))
  const rangeCollections = collections.filter((record) => isWithinRange(record.collectedAt.slice(0, 10)))
  const totalLoaned = rangeLoans.reduce((sum, loan) => sum + loan.principal, 0)
  const totalCollected = rangeCollections
    .filter((record) => record.state === 'active')
    .reduce((total, item) => total + item.amount, 0)
  const pendingLoansAtEnd = allLoans.filter((loan) => !bounds.end || loan.startDate <= bounds.end)
  const totalPending = pendingLoansAtEnd.reduce((sum, loan) => {
    const collectedByEnd = collections
      .filter(
        (record) =>
          record.loanId === loan.id &&
          record.state === 'active' &&
          (!bounds.end || record.collectedAt.slice(0, 10) <= bounds.end),
      )
      .reduce((collectedTotal, record) => collectedTotal + record.amount, 0)
    return sum + Math.max(0, loan.principal - collectedByEnd)
  }, 0)
  const rangeCashTotal = rangeCollections
    .filter((item) => item.state === 'active' && item.mode === 'Cash')
    .reduce((total, item) => total + item.amount, 0)
  const rangeUpiTotal = rangeCollections
    .filter((item) => item.state === 'active' && item.mode === 'UPI')
    .reduce((total, item) => total + item.amount, 0)
  const agentRanking = getAgentRanking(agents, collections)
  const visibleAgentRanking = useMemo(() => {
    const query = agentSearch.trim().toLowerCase()
    return agentRanking.filter(({ agent }) => {
      const matchesRoute = agentRouteFilter === 'all' || agent.routeIds.includes(agentRouteFilter)
      const assignedRoutes = agent.routeIds.map((routeId) => routeNames[routeId] ?? '').join(' ')
      const searchable =
        `${agent.name} ${agent.phone} ${agent.address} ${agent.territory} ${assignedRoutes}`.toLowerCase()
      return matchesRoute && (!query || searchable.includes(query))
    })
  }, [agentRanking, agentRouteFilter, agentSearch, routeNames])
  const customerRanking = useMemo(() => {
    const ranked = getCustomerRanking(customers)
    if (customerRankSort === 'balance') return ranked.toSorted((left, right) => left.balance - right.balance)
    if (customerRankSort === 'activity')
      return ranked.toSorted((left, right) => right.collectionCount - left.collectionCount)
    return ranked
  }, [customers, customerRankSort])

  const visibleCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesStatus = filter === 'All' || customer.status === filter
      const matchesRoute = customerRouteFilter === 'all' || customer.routeId === customerRouteFilter
      const matchesAgent = agentFilter === 'all' || customer.agentId === agentFilter
      const matchesLoan = customer.loans.some(
        (loan) =>
          (cadenceFilter === 'All' || loan.cadence === cadenceFilter) &&
          (loanStatusFilter === 'All' || loan.status === loanStatusFilter),
      )
      const assignedAgent = agents.find((agent) => agent.id === customer.agentId)
      const searchable =
        `${customer.name} ${customer.shopName} ${customer.phone} ${customer.address} ${customer.proof.number} ${customer.alternateContact.name} ${customer.alternateContact.phone} ${customer.alternateContact.address} ${customer.alternateContact.relation} ${routeNames[customer.routeId] ?? ''} ${assignedAgent?.name ?? ''}`.toLowerCase()
      return matchesStatus && matchesRoute && matchesAgent && matchesLoan && (!query || searchable.includes(query))
    })
  }, [
    agentFilter,
    agents,
    cadenceFilter,
    customerRouteFilter,
    customerSearch,
    customers,
    filter,
    loanStatusFilter,
    routeNames,
  ])
  const agentPageCount = Math.max(1, Math.ceil(visibleAgentRanking.length / ITEMS_PER_PAGE))
  const customerPageCount = Math.max(1, Math.ceil(visibleCustomers.length / ITEMS_PER_PAGE))
  const customerRankPageCount = Math.max(1, Math.ceil(customerRanking.length / ITEMS_PER_PAGE))
  const currentAgentPage = Math.min(agentPage, agentPageCount)
  const currentCustomerPage = Math.min(customerPage, customerPageCount)
  const currentCustomerRankPage = Math.min(customerRankPage, customerRankPageCount)
  const pageAgentRanking = visibleAgentRanking.slice(
    (currentAgentPage - 1) * ITEMS_PER_PAGE,
    currentAgentPage * ITEMS_PER_PAGE,
  )
  const pageCustomers = visibleCustomers.slice(
    (currentCustomerPage - 1) * ITEMS_PER_PAGE,
    currentCustomerPage * ITEMS_PER_PAGE,
  )
  const pageCustomerRanking = customerRanking.slice(
    (currentCustomerRankPage - 1) * ITEMS_PER_PAGE,
    currentCustomerRankPage * ITEMS_PER_PAGE,
  )
  const visibleSettlementAgents = isSoloOperator
    ? agents.filter((agent) => agent.id === soloAgent.id)
    : pageAgentRanking.map((item) => item.agent)

  return (
    <section className="view-content admin-view" aria-label="Admin workspace">
      <div hidden={activeSection !== 'overview'}>
        <div className="page-heading admin-heading">
          <div>
            <p className="eyebrow">
              {todayLabel} <span className="eyebrow-divider">/</span> SETTLEMENT OVERVIEW
            </p>
            <h1 id="admin-heading">Collection summary</h1>
            <p className="heading-subtitle">Today's field activity, agent settlement, and customer dues.</p>
          </div>
          <div className="admin-today-tag">
            <span className="live-dot" />
            LIVE LEDGER
          </div>
        </div>

        <div className="financial-range-bar">
          <Select
            label="Financial period"
            value={financialRange}
            onChange={(event) => setFinancialRange(event.target.value as FinancialRange)}
            options={[
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
              { value: 'all', label: 'All time' },
              { value: 'custom', label: 'Custom date range' },
            ]}
          />
          {financialRange === 'custom' && (
            <div className="financial-custom-range">
              <Input
                label="Start date"
                type="date"
                value={customStart}
                onChange={(event) => setCustomStart(event.target.value)}
              />
              <Input
                label="End date"
                type="date"
                value={customEnd}
                onChange={(event) => setCustomEnd(event.target.value)}
              />
            </div>
          )}
          <span className="financial-range-note">
            {bounds.start || bounds.end
              ? `${bounds.start || 'Beginning'} — ${bounds.end || 'Today'}`
              : 'All recorded dates'}
          </span>
        </div>

        <section className="admin-stats" aria-label="Loan and collection totals for selected period">
          <article className="stat-card">
            <span className="stat-card-label">TOTAL LOANED</span>
            <strong className="numeric">{formatCurrency(totalLoaned)}</strong>
            <span className="stat-card-foot">Principal disbursed in period</span>
          </article>
          <article className="stat-card stat-card-primary">
            <span className="stat-card-label">TOTAL COLLECTED</span>
            <strong className="numeric">{formatCurrency(totalCollected)}</strong>
            <span className="stat-card-foot">
              Active entries in period · {rangeCollections.filter((record) => record.state === 'active').length}{' '}
              payments
            </span>
          </article>
          <article className="stat-card stat-card-pending">
            <span className="stat-card-label">PENDING / TO COLLECT</span>
            <strong className="numeric">{formatCurrency(totalPending)}</strong>
            <span className="stat-card-foot">Current balance on loans opened in period</span>
          </article>
          <article className="stat-card">
            <span className="stat-card-label">COLLECTION MODE</span>
            <strong className="numeric">{formatCurrency(rangeCashTotal)} Cash</strong>
            <span className="stat-card-foot">{formatCurrency(rangeUpiTotal)} UPI</span>
          </article>
        </section>

        {activeSection === 'overview' && (
          <Suspense fallback={<div className="chart-loading">Preparing collection charts…</div>}>
            <div className="chart-grid admin-chart-grid">
              <CollectionTrendChart records={rangeCollections} title="Collection trend" />
              <AgentComparisonChart records={rangeCollections} agents={agents} />
            </div>
          </Suspense>
        )}

        {isSoloOperator && <SoloProgressSummary agent={soloAgent} collections={collections} />}
      </div>

      <div hidden={activeSection !== 'agents'}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">TEAM DIRECTORY</p>
            <h1>Agents & performance</h1>
            <p className="heading-subtitle">Review collection performance and reconcile today’s totals.</p>
          </div>
          <Button onClick={onAddAgent}>Add agent</Button>
        </div>
        {!isSoloOperator && (
          <section className="admin-section ranking-section" aria-labelledby="bonus-ranking-title">
            <div className="section-heading admin-section-heading">
              <div>
                <p className="eyebrow">COLLECTION-BASED BONUS INSIGHTS</p>
                <h2 id="bonus-ranking-title">Agent collection ranking</h2>
              </div>
              <span className="section-aside">RANKED BY TOTAL COLLECTED</span>
            </div>
            <div className="agent-directory-filters">
              <Input
                label="Find agent"
                type="search"
                placeholder="Name, phone or route"
                value={agentSearch}
                onChange={(event) => {
                  setAgentSearch(event.target.value)
                  setAgentPage(1)
                }}
                clearable
                onClear={() => {
                  setAgentSearch('')
                  setAgentPage(1)
                }}
              />
              <Select
                label="Route"
                value={agentRouteFilter}
                onChange={(event) => {
                  setAgentRouteFilter(event.target.value)
                  setAgentPage(1)
                }}
                options={[
                  { value: 'all', label: `All routes · ${agents.length}` },
                  ...routes.map((route) => ({
                    value: route.id,
                    label: `${route.name} · ${agents.filter((agent) => agent.routeIds.includes(route.id)).length}`,
                  })),
                ]}
              />
            </div>
            <div className="ranking-list agent-ranking-list">
              {pageAgentRanking.map(({ agent, metrics }, index) => (
                <article className="ranking-row agent-ranking-row" key={agent.id}>
                  <span className="rank-number numeric">{String(index + 1).padStart(2, '0')}</span>
                  <Button variant="ghost" className="ranking-profile-button" onClick={() => onAgentProfile(agent)}>
                    <span className="agent-avatar">{agent.initials}</span>
                    <span className="ranking-identity">
                      <strong>{agent.name}</strong>
                      <small>
                        {agent.territory} · {agent.address}
                      </small>
                    </span>
                  </Button>
                  <div className="ranking-total">
                    <strong className="numeric">{formatCurrency(metrics.total)}</strong>
                    <small>{metrics.count} active entries</small>
                  </div>
                  <div className="ranking-mix">
                    <span>
                      <i className="cash-dot" />
                      Cash <b className="numeric">{formatCurrency(metrics.cash)}</b>
                    </span>
                    <span>
                      <i className="upi-dot" />
                      UPI <b className="numeric">{formatCurrency(metrics.upi)}</b>
                    </span>
                  </div>
                  <span className="ranking-share numeric">
                    {metrics.sharePercent}% <small>of total</small>
                  </span>
                </article>
              ))}
              {visibleAgentRanking.length === 0 && (
                <div className="empty-state">
                  <strong>No agents match</strong>
                  <span>Try another search or route.</span>
                </div>
              )}
            </div>
            <Pagination
              totalItems={visibleAgentRanking.length}
              page={currentAgentPage}
              onPageChange={setAgentPage}
              label="Agents"
            />
          </section>
        )}

        <section className="admin-section" aria-labelledby="settlement-heading">
          <div className="section-heading admin-section-heading">
            <div>
              <p className="eyebrow">CASH-UP & RECONCILIATION</p>
              <h2 id="settlement-heading">Agent settlement</h2>
            </div>
            <span className="section-aside">{visibleSettlementAgents.length} AGENTS</span>
          </div>
          <div className="agent-table">
            <div className="agent-table-head">
              <span>AGENT / ROUTE</span>
              <span>CASH</span>
              <span>UPI</span>
              <span>TOTAL</span>
              <span>OPEN DUES</span>
              <span>SETTLEMENT</span>
            </div>
            {visibleSettlementAgents.map((agent) => {
              const agentToday = todaysCollections.filter((record) => record.agentId === agent.id)
              const agentCash = agentToday
                .filter((record) => record.mode === 'Cash')
                .reduce((sum, record) => sum + record.amount, 0)
              const agentUpi = agentToday
                .filter((record) => record.mode === 'UPI')
                .reduce((sum, record) => sum + record.amount, 0)
              const agentDueCount = customers.filter(
                (customer) => customer.agentId === agent.id && customer.balance > 0,
              ).length
              return (
                <div className="agent-table-row" key={agent.id}>
                  <Button
                    variant="ghost"
                    className="table-agent agent-name-button"
                    onClick={() => onAgentProfile(agent)}
                  >
                    <span className="agent-avatar">{agent.initials}</span>
                    <span>
                      <strong>{agent.name}</strong>
                      <small>
                        {agent.territory} · {agent.address}
                      </small>
                    </span>
                  </Button>
                  <span className="settlement-amount settlement-cash numeric">{formatCurrency(agentCash)}</span>
                  <span className="settlement-amount settlement-upi numeric">{formatCurrency(agentUpi)}</span>
                  <strong className="table-collected numeric">{formatCurrency(agentCash + agentUpi)}</strong>
                  <span className="table-pending">
                    {agentDueCount} <small>customers</small>
                  </span>
                  <Checkbox
                    className="settlement-check"
                    label={settledAgents[agent.id] ? 'Verified' : 'Mark verified'}
                    description="Evening cash-up"
                    checked={Boolean(settledAgents[agent.id])}
                    onChange={(event) => onSettlementChange(agent.id, event.target.checked)}
                  />
                </div>
              )
            })}
          </div>
          {!isSoloOperator && (
            <Pagination
              totalItems={visibleAgentRanking.length}
              page={currentAgentPage}
              onPageChange={setAgentPage}
              label="Agent settlement"
            />
          )}
        </section>
      </div>

      <div hidden={activeSection !== 'customers'}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">CUSTOMER DIRECTORY</p>
            <h1>Customers & loans</h1>
            <p className="heading-subtitle">Search customer accounts, review balances, and manage loan plans.</p>
          </div>
          <Button onClick={onAddCustomer}>Add customer</Button>
        </div>
        <section className="admin-section ledger-section" aria-labelledby="ledger-heading">
          <div className="section-heading admin-section-heading">
            <div>
              <p className="eyebrow">CUSTOMER BALANCES</p>
              <h2 id="ledger-heading">
                Due ledger <span className="heading-count">{visibleCustomers.length}</span>
              </h2>
            </div>
            <Select
              className="agent-ledger-filter"
              aria-label="Filter ledger by agent"
              value={agentFilter}
              onChange={(event) => {
                setAgentFilter(event.target.value)
                setCustomerPage(1)
              }}
              options={[
                { value: 'all', label: 'All agents' },
                ...agents.map((agent) => ({ value: agent.id, label: agent.name })),
              ]}
            />
          </div>
          <div className="customer-directory-filters">
            <Input
              label="Find customer"
              type="search"
              placeholder="Name, phone, route or agent"
              value={customerSearch}
              onChange={(event) => {
                setCustomerSearch(event.target.value)
                setCustomerPage(1)
              }}
              clearable
              onClear={() => {
                setCustomerSearch('')
                setCustomerPage(1)
              }}
            />
            <Select
              label="Route"
              value={customerRouteFilter}
              onChange={(event) => {
                setCustomerRouteFilter(event.target.value)
                setCustomerPage(1)
              }}
              options={[
                { value: 'all', label: `All routes · ${customers.length}` },
                ...routes.map((route) => ({
                  value: route.id,
                  label: `${route.name} · ${customers.filter((customer) => customer.routeId === route.id).length}`,
                })),
              ]}
            />
            <Select
              label="Plan / cadence"
              value={cadenceFilter}
              onChange={(event) => {
                setCadenceFilter(event.target.value as 'All' | PaymentCadence)
                setCustomerPage(1)
              }}
              options={[
                { value: 'All', label: 'All plans' },
                ...(['Daily', 'Weekly', 'Monthly', 'Flexible'] as const).map((cadence) => ({
                  value: cadence,
                  label: cadence,
                })),
              ]}
            />
            <Select
              label="Loan status"
              value={loanStatusFilter}
              onChange={(event) => {
                setLoanStatusFilter(event.target.value as LoanStatusFilter)
                setCustomerPage(1)
              }}
              options={[
                { value: 'All', label: 'All loan statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Closed', label: 'Closed' },
              ]}
            />
          </div>
          <div className="ledger-toolbar">
            <StatusFilters
              value={filter}
              onChange={(value) => {
                setFilter(value)
                setCustomerPage(1)
              }}
            />
            <span className="ledger-total">
              RANGE PENDING <strong className="numeric">{formatCurrency(totalPending)}</strong>
            </span>
          </div>
          <div className="customer-list ledger-list">
            {pageCustomers.length > 0 ? (
              pageCustomers.map((customer) => (
                <CustomerCollectionCard
                  key={customer.id}
                  customer={customer}
                  routeName={routeNames[customer.routeId]}
                  agentName={agents.find((agent) => agent.id === customer.agentId)?.name}
                  onProfile={onCustomerProfile}
                  formatAmount={formatCurrency}
                />
              ))
            ) : (
              <div className="empty-state">
                <strong>No customers match these filters</strong>
                <span>Choose another status or agent.</span>
              </div>
            )}
          </div>
          <Pagination
            totalItems={visibleCustomers.length}
            page={currentCustomerPage}
            onPageChange={setCustomerPage}
            label="Customers"
          />
        </section>

        <section className="admin-section customer-ranking-section" aria-labelledby="customer-ranking-title">
          <div className="section-heading admin-section-heading">
            <div>
              <p className="eyebrow">REPAYMENT BEHAVIOR</p>
              <h2 id="customer-ranking-title">Customer reliability</h2>
            </div>
            <Select
              aria-label="Sort customer reliability ranking"
              value={customerRankSort}
              onChange={(event) => setCustomerRankSort(event.target.value)}
              options={[
                { value: 'score', label: 'Reliability score' },
                { value: 'balance', label: 'Lowest remaining due' },
                { value: 'activity', label: 'Most payment activity' },
              ]}
            />
          </div>
          <div className="ranking-list customer-ranking-list">
            {pageCustomerRanking.map((customer, index) => (
              <article className="ranking-row customer-ranking-row" key={customer.id}>
                <span className="rank-number numeric">{String(index + 1).padStart(2, '0')}</span>
                <Button variant="ghost" className="ranking-profile-button" onClick={() => onCustomerProfile(customer)}>
                  <span className="customer-avatar">
                    {customer.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                  <span className="ranking-identity">
                    <strong>{customer.name}</strong>
                    <small>
                      {routeNames[customer.routeId]} · {agents.find((agent) => agent.id === customer.agentId)?.name}
                    </small>
                  </span>
                </Button>
                <span
                  className={`reliability-tier tier-${customer.reliabilityTier.toLowerCase().replaceAll(' ', '-')}`}
                >
                  {customer.reliabilityTier}
                </span>
                <div className="reliability-score-wrap">
                  <strong className="numeric">
                    {customer.reliabilityScore}
                    <small>/100</small>
                  </strong>
                  <span className="reliability-track">
                    <i style={{ width: `${customer.reliabilityScore}%` }} />
                  </span>
                </div>
                <span className="ranking-balance numeric">
                  {formatCurrency(customer.balance)} <small>remaining</small>
                </span>
              </article>
            ))}
          </div>
          <Pagination
            totalItems={customerRanking.length}
            page={currentCustomerRankPage}
            onPageChange={setCustomerRankPage}
            label="Customer reliability"
          />
        </section>
      </div>

      <div hidden={activeSection !== 'routes'}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">ROUTE MANAGEMENT</p>
            <h1>Routes</h1>
            <p className="heading-subtitle">Review route coverage and assigned agents.</p>
          </div>
          <Button onClick={onAddRoute}>Add route</Button>
        </div>
        <section className="route-directory" aria-label="Routes and assignments">
          {routes.map((route) => {
            const assignedAgent = agents.find((agent) => agent.id === route.agentId)
            const routeCustomers = customers.filter((customer) => customer.routeId === route.id)
            return (
              <article className="route-card" key={route.id}>
                <div className="route-card-heading">
                  <div>
                    <p className="eyebrow">ROUTE · {routeCustomers.length} CUSTOMERS</p>
                    <h2>{route.name}</h2>
                  </div>
                  <span className="route-chip">
                    <span className="route-chip-dot" />
                    {route.area}
                  </span>
                </div>
                <div className="route-card-assignment">
                  <span>Assigned agent</span>
                  {assignedAgent ? (
                    <Button variant="ghost" className="route-agent-link" onClick={() => onAgentProfile(assignedAgent)}>
                      {assignedAgent.name}
                    </Button>
                  ) : (
                    <strong>Unassigned</strong>
                  )}
                </div>
                <span className="route-card-customer-count numeric">{routeCustomers.length} assigned customers</span>
              </article>
            )
          })}
          {routes.length === 0 && (
            <div className="empty-state">
              <strong>No routes yet</strong>
              <span>Add a route to organize customer visits.</span>
            </div>
          )}
        </section>
      </div>

      <div hidden={activeSection !== 'ledger'}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">COLLECTION ACTIVITY</p>
            <h1>Collection ledger</h1>
            <p className="heading-subtitle">Review, filter, and reconcile individual collection records.</p>
          </div>
        </div>
        <CollectionHistory
          records={rangeCollections}
          customers={customers}
          agents={agents}
          admin
          onReverse={onReverse}
        />
      </div>
    </section>
  )
}

export default AdminView
