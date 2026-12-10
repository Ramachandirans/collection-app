import { useState } from 'react'
import Button from '../../components/common/Button'
import Pagination, { ITEMS_PER_PAGE } from '../../components/common/Pagination'
import Select from '../../components/common/Select'
import StatusBadge from '../../components/StatusBadge'
import type {
  Agent,
  AgentCollectionMetrics,
  CollectionRecord,
  CustomerLedgerEntry,
  LoanLedgerEntry,
  PaymentCadence,
  Route,
} from '../../types/collection'
import { formatCurrency } from '../../utils/format'

interface ProfilePageActions {
  onBack: () => void
}

interface CustomerProfilePageProps extends ProfilePageActions {
  customer: CustomerLedgerEntry
  agent?: Agent
  route?: Route
  records: CollectionRecord[]
  onCollect: (loan: LoanLedgerEntry) => void
  onCloseLoan: (loan: LoanLedgerEntry) => void
  onLend: () => void
}

function LoanHistory({ loan, records }: Readonly<{ loan: LoanLedgerEntry; records: CollectionRecord[] }>) {
  const history = records
    .filter((record) => record.loanId === loan.id)
    .toSorted((left, right) => right.collectedAt.localeCompare(left.collectedAt))
  return (
    <div className="loan-history">
      <div className="loan-history-heading">
        <strong>Loan payment history</strong>
        <span>{history.length} entries</span>
      </div>
      {history.length ? (
        history.map((record) => (
          <div className={`profile-history-row ${record.state === 'reversed' ? 'is-reversed' : ''}`} key={record.id}>
            <span>
              {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(
                new Date(record.collectedAt),
              )}{' '}
              · {record.mode} · {record.state}
            </span>
            <strong className="numeric">{formatCurrency(record.amount)}</strong>
          </div>
        ))
      ) : (
        <p className="profile-empty">No payments recorded for this loan.</p>
      )}
    </div>
  )
}

function LoanCard({
  loan,
  records,
  onCollect,
  onCloseLoan,
}: Readonly<{
  loan: LoanLedgerEntry
  records: CollectionRecord[]
  onCollect: (loan: LoanLedgerEntry) => void
  onCloseLoan: (loan: LoanLedgerEntry) => void
}>) {
  const loanRecords = records.filter((record) => record.loanId === loan.id && record.state === 'active')
  const cash = loanRecords.filter((record) => record.mode === 'Cash').reduce((sum, record) => sum + record.amount, 0)
  const upi = loanRecords.filter((record) => record.mode === 'UPI').reduce((sum, record) => sum + record.amount, 0)
  return (
    <article className="loan-profile-card">
      <div className="loan-profile-heading">
        <div>
          <p className="eyebrow">
            {loan.cadence.toUpperCase()} PLAN · {loan.id}
          </p>
          <h3>{formatCurrency(loan.principal)} principal</h3>
        </div>
        <span className={`loan-status loan-status-${loan.status.toLowerCase()}`}>{loan.status}</span>
      </div>
      <div className="loan-profile-grid">
        <div>
          <span>REMAINING</span>
          <strong className="numeric">{formatCurrency(loan.balance)}</strong>
        </div>
        <div>
          <span>COLLECTED</span>
          <strong className="numeric">{formatCurrency(loan.collected)}</strong>
        </div>
        <div>
          <span>INSTALLMENT GUIDANCE</span>
          <strong>
            {loan.installmentLimit
              ? `${formatCurrency(loan.installmentLimit)} / ${loan.cadence.toLowerCase()}`
              : 'Flexible amount'}
          </strong>
        </div>
        <div>
          <span>START → DUE</span>
          <strong>
            {loan.startDate} → {loan.dueDate}
          </strong>
        </div>
        <div>
          <span>TERM</span>
          <strong>{loan.durationDays} days</strong>
        </div>
        <div>
          <span>PAYMENT MIX</span>
          <strong>
            {formatCurrency(cash)} Cash · {formatCurrency(upi)} UPI
          </strong>
        </div>
      </div>
      <LoanHistory loan={loan} records={records} />
      {loan.status === 'Active' && (
        <div className="loan-profile-actions">
          <Button disabled={loan.balance <= 0} onClick={() => onCollect(loan)}>
            {loan.balance > 0 ? `Collect payment · ${formatCurrency(loan.balance)} remaining` : 'Balance cleared'}
          </Button>
          {loan.balance === 0 && (
            <Button variant="secondary" onClick={() => onCloseLoan(loan)}>
              Close / settle loan
            </Button>
          )}
        </div>
      )}
    </article>
  )
}

export function CustomerProfilePage({
  customer,
  agent,
  route,
  records,
  onBack,
  onCollect,
  onCloseLoan,
  onLend,
}: Readonly<CustomerProfilePageProps>) {
  const activeLoans = customer.loans.filter((loan) => loan.status === 'Active')
  const closedLoans = customer.loans.filter((loan) => loan.status === 'Closed')
  return (
    <section className="profile-page" aria-labelledby="customer-profile-title">
      <Button variant="ghost" className="profile-back-button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to customers
      </Button>
      <div className="profile-page-heading">
        <div>
          <p className="eyebrow">CUSTOMER ACCOUNT · {route?.name ?? 'Route not assigned'}</p>
          <h1 id="customer-profile-title">{customer.shopName || customer.name}</h1>
          <p>
            {customer.name} · {agent?.name ?? 'Unassigned agent'}
          </p>
        </div>
        <Button size="lg" onClick={onLend}>
          Lend a new loan
        </Button>
      </div>
      <div className="profile-page-grid">
        <section className="profile-page-panel" aria-label="Customer details">
          <div className="profile-page-panel-heading">
            <h2>Customer details</h2>
            <StatusBadge status={customer.status} />
          </div>
          <dl className="profile-detail-list">
            <div>
              <dt>Customer</dt>
              <dd>{customer.name}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${customer.phone.replaceAll(' ', '')}`}>{customer.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Shop / business</dt>
              <dd>{customer.shopName || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{customer.address || 'Not provided'}</dd>
            </div>
            <div>
              <dt>Route / area</dt>
              <dd>{route?.area ?? 'Not assigned'}</dd>
            </div>
            <div>
              <dt>Assigned agent</dt>
              <dd>{agent?.name ?? 'Not assigned'}</dd>
            </div>
            <div>
              <dt>ID proof</dt>
              <dd>
                {customer.proof.type} · {customer.proof.verificationStatus} · {customer.proof.number || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt>Alternate contact</dt>
              <dd>
                {customer.alternateContact.name || 'Not provided'}
                {customer.alternateContact.relation ? ` · ${customer.alternateContact.relation}` : ''}
              </dd>
            </div>
            <div>
              <dt>Alternate phone</dt>
              <dd>
                {customer.alternateContact.phone ? (
                  <a href={`tel:${customer.alternateContact.phone.replaceAll(' ', '')}`}>
                    {customer.alternateContact.phone}
                  </a>
                ) : (
                  'Not provided'
                )}
              </dd>
            </div>
            <div>
              <dt>Alternate address</dt>
              <dd>{customer.alternateContact.address || 'Not provided'}</dd>
            </div>
          </dl>
        </section>
        <section className="profile-page-panel reliability-page-card" aria-label="Customer reliability">
          <p className="eyebrow">CUSTOMER RELIABILITY</p>
          <h2>{customer.reliabilityTier}</h2>
          <strong className="reliability-page-score numeric">
            {customer.reliabilityScore}
            <span>/100</span>
          </strong>
          <span className="reliability-track">
            <i style={{ width: `${customer.reliabilityScore}%` }} />
          </span>
          <p>Derived from payment consistency, repayment coverage, and current outstanding balance.</p>
          <div className="reliability-page-metrics">
            <div>
              <span>LOANED</span>
              <strong className="numeric">{formatCurrency(customer.totalPrincipal)}</strong>
            </div>
            <div>
              <span>COLLECTED</span>
              <strong className="numeric">{formatCurrency(customer.collected)}</strong>
            </div>
            <div>
              <span>REMAINING</span>
              <strong className="numeric">{formatCurrency(customer.balance)}</strong>
            </div>
          </div>
        </section>
      </div>
      <section className="profile-loan-section" aria-labelledby="active-loans-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CURRENT PLANS</p>
            <h2 id="active-loans-heading">
              Active loans <span className="heading-count">{activeLoans.length}</span>
            </h2>
          </div>
        </div>
        {activeLoans.length ? (
          <div className="loan-profile-list">
            {activeLoans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} records={records} onCollect={onCollect} onCloseLoan={onCloseLoan} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <strong>No active loans</strong>
            <span>Create a new plan when this customer borrows again.</span>
          </div>
        )}
      </section>
      <section className="profile-loan-section" aria-labelledby="closed-loans-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SETTLED PLANS</p>
            <h2 id="closed-loans-heading">
              Closed / previous loans <span className="heading-count">{closedLoans.length}</span>
            </h2>
          </div>
        </div>
        {closedLoans.length ? (
          <div className="loan-profile-list">
            {closedLoans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} records={records} onCollect={onCollect} onCloseLoan={onCloseLoan} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <strong>No closed loans yet</strong>
            <span>Settled plans will remain available here.</span>
          </div>
        )}
      </section>
    </section>
  )
}

interface AgentProfilePageProps extends ProfilePageActions {
  agent: Agent
  routes: Route[]
  customers: CustomerLedgerEntry[]
  records: CollectionRecord[]
  metrics: AgentCollectionMetrics
  canEditPreferences: boolean
  onPreferencesChange: (agentId: string, defaultRouteId: string, defaultCadence: PaymentCadence) => void
  onCustomerProfile: (customer: CustomerLedgerEntry) => void
}

export function AgentProfilePage({
  agent,
  routes,
  customers,
  records,
  metrics,
  canEditPreferences,
  onPreferencesChange,
  onBack,
  onCustomerProfile,
}: Readonly<AgentProfilePageProps>) {
  const [customerPage, setCustomerPage] = useState(1)
  const assignedRoutes = routes.filter((route) => agent.routeIds.includes(route.id) && route.agentId === agent.id)
  const assignedCustomers = customers.filter((customer) => agent.routeIds.includes(customer.routeId))
  const defaultRouteId = assignedRoutes.some((route) => route.id === agent.defaultRouteId)
    ? (agent.defaultRouteId ?? '')
    : (assignedRoutes[0]?.id ?? '')
  const defaultCadence = agent.defaultCadence ?? 'Weekly'
  const pageCount = Math.max(1, Math.ceil(assignedCustomers.length / ITEMS_PER_PAGE))
  const currentPage = Math.min(customerPage, pageCount)
  const pageCustomers = assignedCustomers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
  const recent = records
    .filter((record) => record.agentId === agent.id)
    .toSorted((left, right) => right.collectedAt.localeCompare(left.collectedAt))
    .slice(0, 10)
  return (
    <section className="profile-page" aria-labelledby="agent-profile-title">
      <Button variant="ghost" className="profile-back-button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back
      </Button>
      <div className="profile-page-heading">
        <div>
          <p className="eyebrow">AGENT PROFILE · {assignedRoutes.length} ROUTES</p>
          <h1 id="agent-profile-title">{agent.name}</h1>
          <p>
            {agent.phone} · Joined {agent.joiningDate}
          </p>
        </div>
        <StatusBadge status={agent.active ? 'active' : 'inactive'} />
      </div>
      <div className="profile-page-grid">
        <section className="profile-page-panel">
          <div className="profile-page-panel-heading">
            <h2>Agent details</h2>
          </div>
          <dl className="profile-detail-list">
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${agent.phone.replaceAll(' ', '')}`}>{agent.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{agent.address}</dd>
            </div>
            <div>
              <dt>Joining date</dt>
              <dd>{agent.joiningDate}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{agent.active ? 'Active' : 'Inactive'}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{agent.notes || 'No notes added.'}</dd>
            </div>
            <div>
              <dt>Assigned routes</dt>
              <dd>{assignedRoutes.map((route) => route.name).join(', ') || 'No routes assigned'}</dd>
            </div>
          </dl>
        </section>
        <section className="profile-page-panel profile-agent-metrics">
          <p className="eyebrow">COLLECTION PERFORMANCE</p>
          <strong className="profile-total numeric">{formatCurrency(metrics.total)}</strong>
          <span className="profile-total-caption">Total active collections</span>
          <div className="profile-stat-grid">
            <div>
              <span>CASH</span>
              <strong className="numeric">{formatCurrency(metrics.cash)}</strong>
            </div>
            <div>
              <span>UPI</span>
              <strong className="numeric">{formatCurrency(metrics.upi)}</strong>
            </div>
            <div>
              <span>SHARE</span>
              <strong className="numeric">{metrics.sharePercent}%</strong>
            </div>
            <div>
              <span>ENTRIES</span>
              <strong className="numeric">{metrics.count}</strong>
            </div>
          </div>
        </section>
      </div>
      {canEditPreferences && (
        <section className="profile-page-panel agent-preferences-panel" aria-labelledby="agent-preferences-title">
          <div className="profile-page-panel-heading">
            <div>
              <p className="eyebrow">YOUR WORKSPACE DEFAULTS</p>
              <h2 id="agent-preferences-title">Collection preferences</h2>
            </div>
          </div>
          <p className="agent-preferences-description">
            These defaults prefill the route and payment cadence when you add a customer or loan. You can still change
            them on the form.
          </p>
          <div className="agent-preferences-fields">
            <Select
              label="Default route"
              value={defaultRouteId}
              disabled={assignedRoutes.length === 0}
              helperText={assignedRoutes.length === 0 ? 'Ask an admin to assign a route first.' : undefined}
              options={assignedRoutes.map((route) => ({ value: route.id, label: route.name }))}
              onChange={(event) => onPreferencesChange(agent.id, event.target.value, defaultCadence)}
            />
            <Select
              label="Default payment cadence"
              value={defaultCadence}
              options={(['Daily', 'Weekly', 'Monthly', 'Flexible'] as const).map((cadence) => ({
                value: cadence,
                label: cadence,
              }))}
              onChange={(event) => onPreferencesChange(agent.id, defaultRouteId, event.target.value as PaymentCadence)}
            />
          </div>
        </section>
      )}
      <section className="profile-loan-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ASSIGNED ACCOUNTS</p>
            <h2>
              Customers <span className="heading-count">{assignedCustomers.length}</span>
            </h2>
          </div>
        </div>
        <div className="agent-customer-links">
          {pageCustomers.map((customer) => (
            <Button
              key={customer.id}
              variant="outline"
              className="agent-customer-link"
              onClick={() => onCustomerProfile(customer)}
            >
              <span>
                <strong>{customer.name}</strong>
                <small>
                  {customer.shopName} · {customer.status}
                </small>
              </span>
              <b className="numeric">{formatCurrency(customer.balance)}</b>
            </Button>
          ))}
        </div>
        <Pagination
          totalItems={assignedCustomers.length}
          page={currentPage}
          onPageChange={setCustomerPage}
          label="Assigned customers"
        />
      </section>
      <section className="profile-loan-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIELD HISTORY</p>
            <h2>Recent collections</h2>
          </div>
        </div>
        {recent.length ? (
          recent.map((record) => (
            <div className="profile-history-row" key={record.id}>
              <span>
                {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(
                  new Date(record.collectedAt),
                )}{' '}
                · {record.mode} ·{' '}
                {assignedCustomers.find((customer) => customer.id === record.customerId)?.name ?? 'Customer'}
              </span>
              <strong className="numeric">{formatCurrency(record.amount)}</strong>
            </div>
          ))
        ) : (
          <p className="profile-empty">No collection history yet.</p>
        )}
      </section>
    </section>
  )
}
