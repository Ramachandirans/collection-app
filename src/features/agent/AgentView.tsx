import { lazy, Suspense, useMemo, useState } from 'react'
import CollectionHistory from '../../components/CollectionHistory'
import CustomerCollectionCard from '../../components/CustomerCollectionCard'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import StatusFilters from '../../components/StatusFilters'
import Pagination, { ITEMS_PER_PAGE } from '../../components/common/Pagination'
import type {
  Agent,
  CollectionRecord,
  CustomerLedgerEntry,
  CustomerStatusFilter,
  LoanStatusFilter,
  PaymentCadence,
  Route,
} from '../../types/collection'
import { formatCurrency, formatDate } from '../../utils/format'

const CollectionTrendChart = lazy(() =>
  import('../../components/CollectionCharts').then((charts) => ({ default: charts.CollectionTrendChart })),
)
const PaymentModeChart = lazy(() =>
  import('../../components/CollectionCharts').then((charts) => ({ default: charts.PaymentModeChart })),
)

interface AgentViewProps {
  activeSection: 'today' | 'customers' | 'routes'
  agent: Agent
  customers: CustomerLedgerEntry[]
  collections: CollectionRecord[]
  routeNames: Record<string, string>
  routes: Route[]
  soloMode: boolean
  onAgentProfile: () => void
  onCustomerProfile: (customer: CustomerLedgerEntry) => void
  onCollect: (customer: CustomerLedgerEntry) => void
  onReverse: (recordId: string) => void
  onAddCustomer: () => void
  onAddRoute: () => void
  onEditRoute: (route: Route) => void
}

function localDateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

const today = new Date()
const todayKey = localDateKey(today)
const todayLabel = formatDate(today)

function AgentView({
  activeSection,
  agent,
  customers,
  collections,
  routeNames,
  routes,
  soloMode,
  onAgentProfile,
  onCustomerProfile,
  onCollect,
  onReverse,
  onAddCustomer,
  onAddRoute,
  onEditRoute,
}: Readonly<AgentViewProps>) {
  const [filter, setFilter] = useState<CustomerStatusFilter>('All')
  const [search, setSearch] = useState('')
  const [routeFilter, setRouteFilter] = useState('all')
  const [cadenceFilter, setCadenceFilter] = useState<'All' | PaymentCadence>('All')
  const [loanStatusFilter, setLoanStatusFilter] = useState<LoanStatusFilter>('All')
  const [customerPage, setCustomerPage] = useState(1)
  const agentRecords = collections.filter((record) => soloMode || record.agentId === agent.id)
  const todaysRecords = agentRecords.filter(
    (record) => record.state === 'active' && record.collectedAt.slice(0, 10) === todayKey,
  )
  const cashTotal = todaysRecords
    .filter((record) => record.mode === 'Cash')
    .reduce((total, record) => total + record.amount, 0)
  const upiTotal = todaysRecords
    .filter((record) => record.mode === 'UPI')
    .reduce((total, record) => total + record.amount, 0)
  const paidCount = customers.filter((customer) => customer.status === 'Paid').length
  const partialCount = customers.filter((customer) => customer.status === 'Partial').length
  const pendingCount = customers.filter((customer) => customer.status === 'Pending').length

  const visibleCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return customers.filter((customer) => {
      const matchesStatus = filter === 'All' || customer.status === filter
      const matchesRoute = routeFilter === 'all' || customer.routeId === routeFilter
      const matchesLoan = customer.loans.some(
        (loan) =>
          (cadenceFilter === 'All' || loan.cadence === cadenceFilter) &&
          (loanStatusFilter === 'All' || loan.status === loanStatusFilter),
      )
      const searchable =
        `${customer.name} ${customer.shopName} ${customer.phone} ${customer.address} ${customer.proof.number} ${customer.alternateContact.name} ${customer.alternateContact.phone} ${customer.alternateContact.address} ${customer.alternateContact.relation} ${routeNames[customer.routeId]}`.toLowerCase()
      return matchesStatus && matchesRoute && matchesLoan && (!query || searchable.includes(query))
    })
  }, [cadenceFilter, customers, filter, loanStatusFilter, routeFilter, routeNames, search])
  const pageCount = Math.max(1, Math.ceil(visibleCustomers.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(customerPage, pageCount)
  const pageCustomers = visibleCustomers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  function setCustomerFilter<T>(setter: (value: T) => void, value: T) {
    setter(value)
    setCustomerPage(1)
  }

  return (
    <section className="view-content agent-view" aria-label="Agent workspace">
      <div hidden={activeSection !== 'today'}>
        <div className="page-heading agent-heading">
          <div>
            <p className="eyebrow">{todayLabel}</p>
            <h1 id="agent-heading">Today's Collection</h1>
          </div>
        </div>

        <section className="agent-summary" aria-label="Today's collection summary">
          <div className="agent-total">
            <span className="summary-label">TOTAL COLLECTED TODAY</span>
            <strong className="numeric">{formatCurrency(cashTotal + upiTotal)}</strong>
            <span className="summary-breakdown">
              <span className="cash-dot" />
              Cash <b className="numeric">{formatCurrency(cashTotal)}</b>
              <span className="breakdown-divider">/</span>
              <span className="upi-dot" />
              UPI <b className="numeric">{formatCurrency(upiTotal)}</b>
            </span>
          </div>
        </section>
        <div className="list-toolbar customer-filter-toolbar today-filter-toolbar">
          <Select
            className="route-filter"
            label="Route"
            value={routeFilter}
            onChange={(event) => setCustomerFilter(setRouteFilter, event.target.value)}
            options={[
              { value: 'all', label: 'All routes' },
              ...routes.map((route) => ({ value: route.id, label: route.name })),
            ]}
          />
          <Input
            className="customer-search"
            type="search"
            label="Search"
            placeholder="Shop, customer or phone"
            value={search}
            clearable
            onClear={() => setSearch('')}
            onChange={(event) => {
              setSearch(event.target.value)
              setCustomerPage(1)
            }}
          />
        </div>
        <div className="customer-list">
          {visibleCustomers.slice(0, 20).map((customer) => (
            <CustomerCollectionCard
              key={customer.id}
              customer={customer}
              routeName={routeNames[customer.routeId]}
              onProfile={onCustomerProfile}
              onCollect={onCollect}
              formatAmount={formatCurrency}
            />
          ))}
          {visibleCustomers.length === 0 && (
            <div className="empty-state">
              <strong>No customers found</strong>
              <span>Try another route or search.</span>
            </div>
          )}
        </div>
      </div>

      <section
        className="customer-section"
        aria-labelledby="customer-list-title"
        hidden={activeSection !== 'customers'}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">ASSIGNED ACCOUNTS</p>
            <h1 id="customer-list-title">
              My customers <span className="heading-count">{visibleCustomers.length}</span>
            </h1>
          </div>
          <Button onClick={onAddCustomer}>Add customer</Button>
        </div>
        <div className="list-toolbar customer-filter-toolbar">
          <Input
            className="customer-search"
            type="search"
            placeholder="Name, phone or route"
            aria-label="Search customers by name, phone or route"
            value={search}
            clearable
            onClear={() => setSearch('')}
            onChange={(event) => {
              setSearch(event.target.value)
              setCustomerPage(1)
            }}
          />
          <Select
            className="route-filter"
            label="Route"
            value={routeFilter}
            onChange={(event) => setCustomerFilter(setRouteFilter, event.target.value)}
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
            onChange={(event) => setCustomerFilter(setCadenceFilter, event.target.value as 'All' | PaymentCadence)}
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
            onChange={(event) => setCustomerFilter(setLoanStatusFilter, event.target.value as LoanStatusFilter)}
            options={[
              { value: 'All', label: 'All loan statuses' },
              { value: 'Active', label: 'Active' },
              { value: 'Closed', label: 'Closed' },
            ]}
          />
          <StatusFilters value={filter} onChange={(value) => setCustomerFilter(setFilter, value)} />
        </div>
        <div className="customer-list">
          {pageCustomers.length > 0 ? (
            pageCustomers.map((customer) => (
              <CustomerCollectionCard
                key={customer.id}
                customer={customer}
                routeName={routeNames[customer.routeId]}
                onProfile={onCustomerProfile}
                onCollect={onCollect}
                formatAmount={formatCurrency}
              />
            ))
          ) : (
            <div className="empty-state">
              <strong>No customers found</strong>
              <span>Try another name, phone, route, or status.</span>
            </div>
          )}
        </div>
        <Pagination
          totalItems={visibleCustomers.length}
          page={currentPage}
          onPageChange={setCustomerPage}
          label="Customers"
        />
      </section>

      <section className="customer-section" aria-labelledby="routes-title" hidden={activeSection !== 'routes'}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR ROUTES</p>
            <h1 id="routes-title">Routes</h1>
          </div>
          <Button onClick={onAddRoute}>+ Add Route</Button>
        </div>
        <div className="route-directory">
          {routes.map((route) => {
            const customerCount = customers.filter((customer) => customer.routeId === route.id).length
            return (
              <article className="route-card" key={route.id}>
                <div className="route-card-heading">
                  <div>
                    <p className="eyebrow">ROUTE</p>
                    <h2>{route.name}</h2>
                  </div>
                  <span className="route-chip">
                    <span className="route-chip-dot" />
                    Active
                  </span>
                </div>
                <p className="heading-subtitle">{route.area || 'No area or landmark details'}</p>
                <div className="route-card-assignment">
                  <span className="route-card-customer-count numeric">{customerCount} customers</span>
                  <Button variant="outline" size="sm" onClick={() => onEditRoute(route)}>
                    Edit route
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </section>
  )
}

export default AgentView
