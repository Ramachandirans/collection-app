import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Select from '../components/common/Select'
import { useCollectionState } from '../features/collections/CollectionContext'
import type { CustomerLedgerEntry, LoanLedgerEntry, PaymentMode } from '../types/collection'
import { formatCurrency, formatDate } from '../utils/format'
import { createCollectionSchema } from '../schemas/collectionSchema'

function CollectionSheet({
  customer,
  loan,
  onClose,
  onSave,
}: Readonly<{
  customer: CustomerLedgerEntry
  loan: LoanLedgerEntry
  onClose: () => void
  onSave: (amount: number, mode: PaymentMode, note: string) => void
}>) {
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<PaymentMode>('Cash')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<{ amount?: string; mode?: string; note?: string }>({})

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section className="collection-sheet" role="dialog" aria-modal="true" aria-labelledby="collection-sheet-title">
        <div className="sheet-top">
          <div>
            <p className="eyebrow">COLLECT PAYMENT</p>
            <h2 id="collection-sheet-title">{customer.shopName || customer.name}</h2>
            <p>{customer.name}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            ×
          </Button>
        </div>
        <div className="remaining-line">
          <span>Remaining balance</span>
          <strong className="numeric">{formatCurrency(loan.balance)}</strong>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const result = createCollectionSchema(loan.balance).safeParse({ amount, mode, note })
            if (!result.success) {
              const fieldErrors = result.error.flatten().fieldErrors
              setErrors({ amount: fieldErrors.amount?.[0], mode: fieldErrors.mode?.[0], note: fieldErrors.note?.[0] })
              return
            }
            setErrors({})
            onSave(result.data.amount, result.data.mode, result.data.note ?? '')
          }}
          noValidate
        >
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
            error={errors.amount}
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
            error={errors.note}
          />
          <Button type="submit" size="lg" fullWidth>
            Save Collection
          </Button>
        </form>
      </section>
    </div>
  )
}

export default function CollectionsPage() {
  const { routes, customers, loans, collections, saveCollection } = useCollectionState()
  const [routeId, setRouteId] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<{ customerId: string; loanId: string } | null>(null)
  const navigate = useNavigate()

  const localToday = new Date().toLocaleDateString('en-CA')
  const todaysRecords = collections.filter(
    (record) => record.state === 'active' && record.collectedAt.slice(0, 10) === localToday,
  )
  const cash = todaysRecords.filter((record) => record.mode === 'Cash').reduce((sum, record) => sum + record.amount, 0)
  const upi = todaysRecords.filter((record) => record.mode === 'UPI').reduce((sum, record) => sum + record.amount, 0)

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return customers.filter((customer) => {
      const routeMatches = routeId === 'all' || customer.routeId === routeId
      const searchMatches =
        !query || `${customer.name} ${customer.shopName} ${customer.phone}`.toLowerCase().includes(query)
      return routeMatches && searchMatches
    })
  }, [customers, routeId, search])

  const selectedCustomer = selected ? customers.find((customer) => customer.id === selected.customerId) : undefined
  const selectedLoan = selected ? loans.find((loan) => loan.id === selected.loanId) : undefined

  return (
    <section className="mvp-view">
      <div className="mvp-heading">
        <p className="eyebrow">{formatDate(new Date())}</p>
        <h1>Today's Collection</h1>
      </div>
      <section className="today-summary" aria-label="Today's collection summary">
        <div className="today-total">
          <span>Total Collected</span>
          <strong className="numeric">{formatCurrency(cash + upi)}</strong>
        </div>
        <div>
          <span>Cash</span>
          <strong className="numeric">{formatCurrency(cash)}</strong>
        </div>
        <div>
          <span>UPI</span>
          <strong className="numeric">{formatCurrency(upi)}</strong>
        </div>
      </section>
      <div className="collection-filters">
        <Select
          aria-label="Route filter"
          value={routeId}
          onChange={(event) => setRouteId(event.target.value)}
          options={[
            { value: 'all', label: 'All routes' },
            ...routes.map((route) => ({ value: route.id, label: route.name })),
          ]}
        />
        <Input
          aria-label="Search customers"
          type="search"
          placeholder="Shop, customer or phone"
          value={search}
          clearable
          onClear={() => setSearch('')}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <div className="customer-list">
        {visible.map((customer) => {
          const loan = customer.loans.find((item) => item.status === 'Active' && item.balance > 0)
          return (
            <article className="quick-customer" key={customer.id}>
              <button type="button" className="quick-profile" onClick={() => navigate(`/customers/${customer.id}`)}>
                <span className="customer-avatar">
                  {customer.name
                    .split(/\s+/)
                    .map((part) => part[0])
                    .join('')
                    .slice(0, 2)}
                </span>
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
                disabled={!loan}
                onClick={() => loan && setSelected({ customerId: customer.id, loanId: loan.id })}
              >
                Collect
              </Button>
            </article>
          )
        })}
        {visible.length === 0 && (
          <div className="empty-state">
            <strong>No customers found</strong>
            <span>Try another route or search.</span>
          </div>
        )}
      </div>
      {selectedCustomer && selectedLoan && (
        <CollectionSheet
          customer={selectedCustomer}
          loan={selectedLoan}
          onClose={() => setSelected(null)}
          onSave={(amount, mode, note) => {
            saveCollection(selectedLoan.id, amount, mode, note)
            setSelected(null)
          }}
        />
      )}
    </section>
  )
}
