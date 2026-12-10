import StatusBadge from './StatusBadge'
import Button from './common/Button'
import type { CustomerLedgerEntry } from '../types/collection'

interface CustomerCollectionCardProps {
  customer: CustomerLedgerEntry
  routeName: string
  agentName?: string
  onProfile?: (customer: CustomerLedgerEntry) => void
  onCollect?: (customer: CustomerLedgerEntry) => void
  formatAmount: (amount: number) => string
}

function CustomerCollectionCard({
  customer,
  routeName,
  agentName,
  onProfile,
  onCollect,
  formatAmount,
}: Readonly<CustomerCollectionCardProps>) {
  return (
    <article className="customer-card">
      <div className="customer-primary">
        <div className="customer-avatar" aria-hidden="true">
          {customer.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)}
        </div>
        <div className="customer-identity">
          <div className="customer-name-line">
            {onProfile ? (
              <Button variant="ghost" size="sm" className="customer-name-button" onClick={() => onProfile(customer)}>
                {customer.name}
              </Button>
            ) : (
              <h3>{customer.name}</h3>
            )}
            <StatusBadge status={customer.status} />
          </div>
          {customer.shopName && <p className="customer-shop-name">{customer.shopName}</p>}
          <a className="customer-phone" href={`tel:${customer.phone.replaceAll(' ', '')}`}>
            {customer.phone}
          </a>
          <p className="customer-route">
            <span>{routeName}</span>
            {agentName && <span className="assigned-agent">{agentName}</span>}
          </p>
          <p className="customer-address">{customer.address}</p>
          <p className="last-payment">
            {customer.lastPayment
              ? `Last ${customer.lastPayment.mode} · ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(customer.lastPayment.collectedAt))}`
              : 'No payment recorded'}
          </p>
        </div>
      </div>
      <div className="customer-balance">
        <span className="meta-label">Remaining / {formatAmount(customer.totalPrincipal)}</span>
        <strong className={customer.balance === 0 ? 'balance-paid' : ''}>{formatAmount(customer.balance)}</strong>
      </div>
      {onCollect && (
        <Button
          className="button-collect"
          size="md"
          onClick={() => onCollect(customer)}
          disabled={customer.balance === 0}
        >
          {customer.balance === 0 ? 'Collected' : 'Collect'}
        </Button>
      )}
    </article>
  )
}

export default CustomerCollectionCard
