import { useMemo, useState, type FormEvent } from 'react'
import Button from './components/common/Button'
import Input from './components/common/Input'
import Select from './components/common/Select'
import CustomerEntryModal from './components/CustomerEntryModal'
import LoanEntryModal from './components/LoanEntryModal'
import Pagination, { ITEMS_PER_PAGE } from './components/common/Pagination'
import Textarea from './components/common/Textarea'
import Checkbox from './components/common/Checkbox'
import { mockAgents, mockCollections, mockCustomers, mockLoans, mockRoutes } from './data/mockCollections'
import { deriveCustomerLedger, deriveLoanLedger } from './utils/collectionMetrics'
import { calculateDueDate } from './utils/loans'
import { formatCurrency, formatDate } from './utils/format'
import type {
  CollectionRecord,
  Customer,
  CustomerIntakeDraft,
  LoanDraft,
  LoanLedgerEntry,
  LoanStatusFilter,
  PaymentMode,
  Route,
} from './types/collection'
import './styles/solo.css'

let generatedId = 0
function localId(prefix: string) {
  generatedId += 1
  return `${prefix}-${Date.now()}-${generatedId}`
}

function localDateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

type Tab = 'today' | 'customers' | 'routes'

function LoginPage({ onLogin }: Readonly<{ onLogin: () => void }>) {
  const [mobile, setMobile] = useState('')
  const [pin, setPin] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mobile.trim() && pin.length === 4) onLogin()
  }

  function fillDemo() {
    setMobile('98765 10234')
    setPin('1234')
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span>R</span>
          <div>
            <strong>RouteLedger</strong>
            <small>Solo collection</small>
          </div>
        </div>
        <div className="login-heading">
          <p className="eyebrow">OWNER LOGIN</p>
          <h1 id="login-title">Good to see you</h1>
          <p>Sign in to manage today's collections.</p>
        </div>
        <form className="login-form" onSubmit={submit}>
          <Input
            id="login-mobile"
            label="Mobile Number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={mobile}
            onChange={(event) => setMobile(event.target.value)}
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
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
            required
          />
          <Button type="submit" size="lg" fullWidth disabled={!mobile.trim() || pin.length !== 4}>
            Sign In
          </Button>
        </form>
        <button type="button" className="demo-link" onClick={fillDemo}>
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

interface CollectionSheetProps {
  customerName: string
  shopName: string
  loan: LoanLedgerEntry
  onClose: () => void
  onSave: (amount: number, mode: PaymentMode, note: string) => void
}

function CollectionSheet({ customerName, shopName, loan, onClose, onSave }: Readonly<CollectionSheetProps>) {
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<PaymentMode>('Cash')
  const [note, setNote] = useState('')
  const numericAmount = Number(amount)
  const valid = Number.isFinite(numericAmount) && numericAmount > 0 && numericAmount <= loan.balance

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (valid) onSave(numericAmount, mode, note.trim())
  }

  return (
    <div
      className="solo-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="collection-sheet" role="dialog" aria-modal="true" aria-labelledby="collection-sheet-title">
        <div className="sheet-grip" />
        <div className="sheet-top">
          <div>
            <p className="eyebrow">COLLECT PAYMENT</p>
            <h2 id="collection-sheet-title">{shopName || customerName}</h2>
            <p>{customerName}</p>
          </div>
          <Button variant="ghost" size="sm" className="sheet-close" onClick={onClose} aria-label="Close">
            ×
          </Button>
        </div>
        <div className="remaining-line">
          <span>Remaining balance</span>
          <strong className="numeric">{formatCurrency(loan.balance)}</strong>
        </div>
        <form onSubmit={submit}>
          <Input
            id="quick-amount"
            label="Amount"
            type="number"
            inputMode="decimal"
            min="1"
            max={loan.balance}
            step="1"
            prefix="₹"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            autoFocus
          />
          <fieldset className="payment-modes">
            <legend>Payment Mode</legend>
            <button type="button" className={mode === 'Cash' ? 'is-selected' : ''} onClick={() => setMode('Cash')}>
              Cash
            </button>
            <button type="button" className={mode === 'UPI' ? 'is-selected' : ''} onClick={() => setMode('UPI')}>
              UPI
            </button>
          </fieldset>
          <Input
            id="quick-note"
            label="Note (optional)"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={80}
            placeholder="Short note"
          />
          <Button type="submit" size="lg" fullWidth disabled={!valid}>
            Save Collection
          </Button>
        </form>
      </section>
    </div>
  )
}

function SoloApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('today')
  const [routes, setRoutes] = useState<Route[]>(mockRoutes)
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers)
  const [loans, setLoans] = useState(mockLoans)
  const [collections, setCollections] = useState<CollectionRecord[]>(mockCollections)
  const [routeFilter, setRouteFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loanStatusFilter, setLoanStatusFilter] = useState<LoanStatusFilter>('All')
  const [customerPage, setCustomerPage] = useState(1)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [collectionLoanId, setCollectionLoanId] = useState<string | null>(null)
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [loanCustomerId, setLoanCustomerId] = useState<string | null>(null)
  const [routeEditor, setRouteEditor] = useState<{ id?: string; name: string; area: string; active: boolean } | null>(
    null,
  )
  const [activeRoutes, setActiveRoutes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(mockRoutes.map((route) => [route.id, true])),
  )

  const owner = mockAgents[0]
  const loanLedger = useMemo(() => deriveLoanLedger(loans, collections), [loans, collections])
  const customerLedger = useMemo(
    () => deriveCustomerLedger(customers, loanLedger, collections),
    [customers, loanLedger, collections],
  )

  const todayKey = localDateKey(new Date())
  const todayRecords = collections.filter(
    (record) => record.state === 'active' && record.collectedAt.slice(0, 10) === todayKey,
  )
  const cashTotal = todayRecords
    .filter((record) => record.mode === 'Cash')
    .reduce((sum, record) => sum + record.amount, 0)
  const upiTotal = todayRecords
    .filter((record) => record.mode === 'UPI')
    .reduce((sum, record) => sum + record.amount, 0)

  const todayCustomers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return customerLedger.filter((customer) => {
      const matchesRoute = routeFilter === 'all' || customer.routeId === routeFilter
      const searchable = `${customer.name} ${customer.shopName} ${customer.phone}`.toLowerCase()
      return matchesRoute && (!query || searchable.includes(query))
    })
  }, [customerLedger, routeFilter, search])

  const customerList = useMemo(() => {
    const query = search.trim().toLowerCase()
    return customerLedger.filter((customer) => {
      const matchesRoute = routeFilter === 'all' || customer.routeId === routeFilter
      const matchesLoan = loanStatusFilter === 'All' || customer.loans.some((loan) => loan.status === loanStatusFilter)
      const searchable = `${customer.name} ${customer.shopName} ${customer.phone}`.toLowerCase()
      return matchesRoute && matchesLoan && (!query || searchable.includes(query))
    })
  }, [customerLedger, loanStatusFilter, routeFilter, search])

  const pageCount = Math.max(1, Math.ceil(customerList.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(customerPage, pageCount)
  const pagedCustomers = customerList.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
  const selectedCustomer = selectedCustomerId
    ? customerLedger.find((customer) => customer.id === selectedCustomerId)
    : undefined
  const collectionLoan = collectionLoanId ? loanLedger.find((loan) => loan.id === collectionLoanId) : undefined
  const collectionCustomer = collectionLoan
    ? customerLedger.find((customer) => customer.id === collectionLoan.customerId)
    : undefined

  function addCustomer(draft: CustomerIntakeDraft) {
    const id = localId('customer')
    const customer: Customer = { id, ...draft.customer, agentId: owner.id }
    const loan: (typeof loans)[number] = {
      id: localId('loan'),
      customerId: id,
      agentId: owner.id,
      routeId: customer.routeId,
      ...draft.loan,
      dueDate: calculateDueDate(draft.loan.startDate, draft.loan.durationDays),
      status: 'Active',
    }
    setCustomers((current) => [customer, ...current])
    setLoans((current) => [loan, ...current])
    setShowCustomerForm(false)
  }

  function saveCollection(amount: number, mode: PaymentMode, note: string) {
    if (!collectionLoan || amount <= 0 || amount > collectionLoan.balance) return
    const record: CollectionRecord = {
      id: localId('collection'),
      loanId: collectionLoan.id,
      customerId: collectionLoan.customerId,
      agentId: owner.id,
      amount,
      mode,
      note: note || undefined,
      collectedAt: new Date().toISOString(),
      state: 'active',
      statusAtCollection: collectionLoan.balance === amount ? 'Paid' : 'Partial',
    }
    setCollections((current) => [record, ...current])
    setCollectionLoanId(null)
  }

  function addLoan(customerId: string, draft: LoanDraft) {
    const customer = customers.find((item) => item.id === customerId)
    if (!customer) return
    const loan: (typeof loans)[number] = {
      id: localId('loan'),
      customerId,
      agentId: owner.id,
      routeId: customer.routeId,
      ...draft,
      dueDate: calculateDueDate(draft.startDate, draft.durationDays),
      status: 'Active',
    }
    setLoans((current) => [loan, ...current])
    setLoanCustomerId(null)
  }

  function saveRoute() {
    if (!routeEditor?.name.trim()) return
    const routeId = routeEditor.id
    if (routeId) {
      setRoutes((current) =>
        current.map((route) =>
          route.id === routeId ? { ...route, name: routeEditor.name.trim(), area: routeEditor.area.trim() } : route,
        ),
      )
      setActiveRoutes((current) => ({ ...current, [routeId]: routeEditor.active }))
    } else {
      const id = localId('route')
      setRoutes((current) => [
        ...current,
        { id, name: routeEditor.name.trim(), area: routeEditor.area.trim(), agentId: owner.id },
      ])
      setActiveRoutes((current) => ({ ...current, [id]: routeEditor.active }))
    }
    setRouteEditor(null)
  }

  if (!isLoggedIn) return <LoginPage onLogin={() => setIsLoggedIn(true)} />

  return (
    <div className="solo-app">
      <header className="solo-header">
        <div className="solo-brand">
          <span>R</span>
          <strong>RouteLedger</strong>
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsLoggedIn(false)}>
          Logout
        </Button>
      </header>
      <main className="solo-main">
        {activeTab === 'today' && (
          <section className="solo-view" aria-labelledby="today-title">
            <div className="today-heading">
              <div>
                <p className="eyebrow">{formatDate(new Date())}</p>
                <h1 id="today-title">Today's Collection</h1>
              </div>
            </div>
            <section className="today-summary" aria-label="Today's collection summary">
              <div className="today-total">
                <span>Total Collected</span>
                <strong className="numeric">{formatCurrency(cashTotal + upiTotal)}</strong>
              </div>
              <div>
                <span>
                  <i className="cash-dot" />
                  Cash
                </span>
                <strong className="numeric">{formatCurrency(cashTotal)}</strong>
              </div>
              <div>
                <span>
                  <i className="upi-dot" />
                  UPI
                </span>
                <strong className="numeric">{formatCurrency(upiTotal)}</strong>
              </div>
            </section>
            <div className="today-filters">
              <Select
                aria-label="Route filter"
                value={routeFilter}
                onChange={(event) => setRouteFilter(event.target.value)}
                options={[
                  { value: 'all', label: 'All routes' },
                  ...routes.map((route) => ({ value: route.id, label: route.name })),
                ]}
              />
              <Input
                aria-label="Search customers"
                type="search"
                placeholder="Search shop, customer or phone"
                value={search}
                clearable
                onClear={() => setSearch('')}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="quick-customer-list">
              {todayCustomers.map((customer) => {
                const activeLoan = customer.loans.find((loan) => loan.status === 'Active' && loan.balance > 0)
                return (
                  <article className="quick-customer" key={customer.id}>
                    <button
                      type="button"
                      className="quick-profile"
                      onClick={() => {
                        setSelectedCustomerId(customer.id)
                        setActiveTab('customers')
                      }}
                    >
                      <span className="customer-avatar">{initials(customer.name)}</span>
                      <span>
                        <strong>{customer.shopName || customer.name}</strong>
                        <small>
                          {customer.name} · {customer.phone}
                        </small>
                      </span>
                    </button>
                    <div className="quick-balance">
                      <small>Balance</small>
                      <strong className="numeric">{formatCurrency(customer.balance)}</strong>
                    </div>
                    <Button
                      size="lg"
                      disabled={!activeLoan}
                      onClick={() => activeLoan && setCollectionLoanId(activeLoan.id)}
                    >
                      Collect
                    </Button>
                  </article>
                )
              })}
              {todayCustomers.length === 0 && (
                <div className="empty-state">
                  <strong>No customers found</strong>
                  <span>Try another route or search.</span>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'customers' &&
          (selectedCustomer ? (
            <section className="profile-view">
              <Button variant="ghost" onClick={() => setSelectedCustomerId(null)}>
                ← Back to customers
              </Button>
              <div className="profile-title">
                <div>
                  <p className="eyebrow">CUSTOMER PROFILE</p>
                  <h1>{selectedCustomer.shopName || selectedCustomer.name}</h1>
                </div>
                <Button onClick={() => setLoanCustomerId(selectedCustomer.id)}>+ Add New Loan</Button>
              </div>
              <div className="profile-details">
                <div>
                  <span>Customer</span>
                  <strong>{selectedCustomer.name}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>
                    <a href={`tel:${selectedCustomer.phone.replace(/\s/g, '')}`}>{selectedCustomer.phone}</a>
                  </strong>
                </div>
                <div>
                  <span>Shop address</span>
                  <strong>{selectedCustomer.address || 'Not provided'}</strong>
                </div>
                <div>
                  <span>ID proof</span>
                  <strong>
                    {selectedCustomer.proof.type}: {selectedCustomer.proof.number || 'Not provided'} ·{' '}
                    {selectedCustomer.proof.verificationStatus}
                  </strong>
                </div>
                <div>
                  <span>Backup contact</span>
                  <strong>
                    {selectedCustomer.alternateContact.name || 'Not provided'} ·{' '}
                    {selectedCustomer.alternateContact.relation || 'No relation'}
                  </strong>
                </div>
                <div>
                  <span>Backup phone</span>
                  <strong>
                    {selectedCustomer.alternateContact.phone ? (
                      <a href={`tel:${selectedCustomer.alternateContact.phone.replace(/\s/g, '')}`}>
                        {selectedCustomer.alternateContact.phone}
                      </a>
                    ) : (
                      'Not provided'
                    )}
                  </strong>
                </div>
              </div>
              <section className="loan-section">
                <div className="section-title">
                  <h2>Current / Pending Loans</h2>
                </div>
                {selectedCustomer.loans
                  .filter((loan) => loan.status === 'Active')
                  .map((loan) => (
                    <LoanCard
                      key={loan.id}
                      loan={loan}
                      collections={collections}
                      onCollect={() => setCollectionLoanId(loan.id)}
                    />
                  ))}
                {!selectedCustomer.loans.some((loan) => loan.status === 'Active') && (
                  <div className="empty-state">
                    <strong>No active loans</strong>
                  </div>
                )}
              </section>
              <section className="loan-section">
                <div className="section-title">
                  <h2>Previous / Closed Loans</h2>
                </div>
                {selectedCustomer.loans
                  .filter((loan) => loan.status === 'Closed')
                  .map((loan) => (
                    <LoanCard key={loan.id} loan={loan} collections={collections} />
                  ))}
                {!selectedCustomer.loans.some((loan) => loan.status === 'Closed') && (
                  <div className="empty-state">
                    <strong>No closed loans</strong>
                  </div>
                )}
              </section>
            </section>
          ) : (
            <section className="solo-view" aria-labelledby="customers-title">
              <div className="profile-title">
                <div>
                  <p className="eyebrow">CUSTOMER DIRECTORY</p>
                  <h1 id="customers-title">Customers & Loans</h1>
                </div>
                <Button onClick={() => setShowCustomerForm(true)}>+ Add Customer</Button>
              </div>
              <div className="customer-filters">
                <Select
                  label="Route"
                  value={routeFilter}
                  onChange={(event) => {
                    setRouteFilter(event.target.value)
                    setCustomerPage(1)
                  }}
                  options={[
                    { value: 'all', label: 'All routes' },
                    ...routes.map((route) => ({ value: route.id, label: route.name })),
                  ]}
                />
                <Select
                  label="Loan Status"
                  value={loanStatusFilter}
                  onChange={(event) => {
                    setLoanStatusFilter(event.target.value as LoanStatusFilter)
                    setCustomerPage(1)
                  }}
                  options={[
                    { value: 'All', label: 'All' },
                    { value: 'Active', label: 'Pending / Active' },
                    { value: 'Closed', label: 'Closed' },
                  ]}
                />
                <Input
                  label="Search"
                  type="search"
                  placeholder="Shop, name or phone"
                  value={search}
                  clearable
                  onClear={() => setSearch('')}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setCustomerPage(1)
                  }}
                />
              </div>
              <div className="customer-table">
                {pagedCustomers.map((customer) => (
                  <button
                    type="button"
                    className="customer-row"
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                  >
                    <span className="customer-avatar">{initials(customer.name)}</span>
                    <span className="customer-row-main">
                      <strong>{customer.shopName || customer.name}</strong>
                      <small>
                        {customer.name} · {customer.phone}
                      </small>
                    </span>
                    <span className="customer-row-balance">
                      <small>Balance</small>
                      <strong className="numeric">{formatCurrency(customer.balance)}</strong>
                    </span>
                    <span className="customer-row-arrow">›</span>
                  </button>
                ))}
                {pagedCustomers.length === 0 && (
                  <div className="empty-state">
                    <strong>No customers found</strong>
                  </div>
                )}
              </div>
              <Pagination
                totalItems={customerList.length}
                page={currentPage}
                onPageChange={setCustomerPage}
                label="Customers"
              />
            </section>
          ))}

        {activeTab === 'routes' && (
          <section className="solo-view" aria-labelledby="routes-title">
            <div className="profile-title">
              <div>
                <p className="eyebrow">YOUR ROUTES</p>
                <h1 id="routes-title">Routes</h1>
              </div>
              <Button onClick={() => setRouteEditor({ name: '', area: '', active: true })}>+ Add Route</Button>
            </div>
            <div className="route-grid">
              {routes.map((route) => {
                const count = customers.filter((customer) => customer.routeId === route.id).length
                return (
                  <article className="route-card" key={route.id}>
                    <div className="route-card-heading">
                      <div>
                        <h2>{route.name}</h2>
                        <p>{route.area || 'No area details'}</p>
                      </div>
                      <span className={activeRoutes[route.id] ? 'route-active' : 'route-inactive'}>
                        {activeRoutes[route.id] ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="route-card-footer">
                      <span className="numeric">{count} customers</span>
                      <Button
                        variant="outline"
                        onClick={() =>
                          setRouteEditor({
                            id: route.id,
                            name: route.name,
                            area: route.area,
                            active: activeRoutes[route.id] !== false,
                          })
                        }
                      >
                        Edit
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={activeTab === 'today' ? 'is-active' : ''}
          onClick={() => {
            setActiveTab('today')
            setSelectedCustomerId(null)
          }}
        >
          <span aria-hidden="true">●</span>
          <small>Today</small>
        </button>
        <button
          type="button"
          className={activeTab === 'customers' ? 'is-active' : ''}
          onClick={() => setActiveTab('customers')}
        >
          <span aria-hidden="true">♟</span>
          <small>Customers</small>
        </button>
        <button
          type="button"
          className={activeTab === 'routes' ? 'is-active' : ''}
          onClick={() => {
            setActiveTab('routes')
            setSelectedCustomerId(null)
          }}
        >
          <span aria-hidden="true">⌖</span>
          <small>Routes</small>
        </button>
      </nav>

      {collectionCustomer && collectionLoan && (
        <CollectionSheet
          customerName={collectionCustomer.name}
          shopName={collectionCustomer.shopName}
          loan={collectionLoan}
          onClose={() => setCollectionLoanId(null)}
          onSave={saveCollection}
        />
      )}
      {showCustomerForm && (
        <CustomerEntryModal
          agents={[owner]}
          routes={routes}
          defaultAgentId={owner.id}
          defaultRouteId={owner.routeId}
          defaultCadence="Weekly"
          soloMode
          onClose={() => setShowCustomerForm(false)}
          onSave={addCustomer}
        />
      )}
      {loanCustomerId &&
        (() => {
          const customer = customers.find((item) => item.id === loanCustomerId)
          return customer ? (
            <LoanEntryModal
              customer={customer}
              defaultCadence="Weekly"
              onClose={() => setLoanCustomerId(null)}
              onSave={(draft) => addLoan(customer.id, draft)}
            />
          ) : null
        })()}
      {routeEditor && (
        <div className="solo-modal-backdrop" role="presentation">
          <section className="route-editor" role="dialog" aria-modal="true" aria-labelledby="route-editor-title">
            <div className="sheet-top">
              <div>
                <p className="eyebrow">ROUTE DETAILS</p>
                <h2 id="route-editor-title">{routeEditor.id ? 'Edit Route' : 'Add Route'}</h2>
              </div>
              <Button variant="ghost" onClick={() => setRouteEditor(null)} aria-label="Close">
                ×
              </Button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                saveRoute()
              }}
            >
              <Input
                label="Route name"
                value={routeEditor.name}
                onChange={(event) =>
                  setRouteEditor((current) => (current ? { ...current, name: event.target.value } : current))
                }
                required
              />
              <Textarea
                label="Area / landmarks"
                value={routeEditor.area}
                onChange={(event) =>
                  setRouteEditor((current) => (current ? { ...current, area: event.target.value } : current))
                }
                rows={3}
              />
              <Checkbox
                label="Active route"
                checked={routeEditor.active}
                onChange={(event) =>
                  setRouteEditor((current) => (current ? { ...current, active: event.target.checked } : current))
                }
              />
              <div className="route-editor-actions">
                <Button type="button" variant="ghost" onClick={() => setRouteEditor(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Route</Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

function LoanCard({
  loan,
  collections,
  onCollect,
}: Readonly<{ loan: LoanLedgerEntry; collections: CollectionRecord[]; onCollect?: () => void }>) {
  const history = collections
    .filter((record) => record.loanId === loan.id && record.state === 'active')
    .toSorted((left, right) => right.collectedAt.localeCompare(left.collectedAt))
  return (
    <article className="loan-card">
      <div className="loan-card-head">
        <div>
          <span>
            {loan.cadence} · {loan.durationDays} days
          </span>
          <strong className="numeric">{formatCurrency(loan.principal)} principal</strong>
        </div>
        <span className="loan-status">{loan.status}</span>
      </div>
      <div className="loan-card-metrics">
        <div>
          <span>Remaining</span>
          <strong className="numeric">{formatCurrency(loan.balance)}</strong>
        </div>
        <div>
          <span>Collected</span>
          <strong className="numeric">{formatCurrency(loan.collected)}</strong>
        </div>
        <div>
          <span>Due date</span>
          <strong>{loan.dueDate}</strong>
        </div>
      </div>
      {history.length > 0 && (
        <div className="loan-history">
          {history.map((record) => (
            <div key={record.id}>
              <span>
                {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(
                  new Date(record.collectedAt),
                )}{' '}
                · {record.mode}
              </span>
              <strong className="numeric">{formatCurrency(record.amount)}</strong>
            </div>
          ))}
        </div>
      )}
      {onCollect && loan.balance > 0 && (
        <Button fullWidth onClick={onCollect}>
          Collect
        </Button>
      )}
    </article>
  )
}

export default SoloApp
