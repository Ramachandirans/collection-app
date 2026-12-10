import { useMemo, useState } from 'react'
import Button from './common/Button'
import Checkbox from './common/Checkbox'
import Input from './common/Input'
import Select from './common/Select'
import StatusBadge from './StatusBadge'
import type {
  Agent,
  CollectionRecord,
  CustomerLedgerEntry,
  DatePreset,
  RecordSort,
  RecordStatusFilter,
} from '../types/collection'
import { formatCurrency } from '../utils/format'

interface CollectionHistoryProps {
  records: CollectionRecord[]
  customers: CustomerLedgerEntry[]
  agents: Agent[]
  admin?: boolean
  onReverse?: (recordId: string) => void
}

const statusOptions: { value: RecordStatusFilter; label: string }[] = [
  { value: 'All', label: 'All statuses' },
  { value: 'Paid', label: 'Paid customers' },
  { value: 'Partial', label: 'Partial customers' },
  { value: 'Pending', label: 'Pending customers' },
  { value: 'Active', label: 'Active records' },
  { value: 'Reversed', label: 'Reversed records' },
]

function dateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function getRange(preset: DatePreset) {
  const end = dateKey(new Date())
  if (preset === 'all') return { from: '', to: '' }
  if (preset === 'today') return { from: end, to: end }
  const start = new Date()
  start.setDate(start.getDate() - 6)
  return { from: dateKey(start), to: end }
}

function CollectionHistory({ records, customers, agents, admin = false, onReverse }: Readonly<CollectionHistoryProps>) {
  const [preset, setPreset] = useState<DatePreset>('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [status, setStatus] = useState<RecordStatusFilter>('All')
  const [sort, setSort] = useState<RecordSort>('newest')
  const [includeReversed, setIncludeReversed] = useState(true)
  const customerById = useMemo(() => new Map(customers.map((customer) => [customer.id, customer])), [customers])
  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents])

  const visibleRecords = useMemo(() => {
    const filtered = records.filter((record) => {
      const customer = customerById.get(record.customerId)
      const recordDate = record.collectedAt.slice(0, 10)
      const matchesDate = (!fromDate || recordDate >= fromDate) && (!toDate || recordDate <= toDate)
      const matchesState = includeReversed || record.state !== 'reversed'
      const matchesStatus =
        status === 'All' ||
        (status === 'Active' && record.state === 'active') ||
        (status === 'Reversed' && record.state === 'reversed') ||
        (status === 'Paid' && customer?.status === 'Paid') ||
        (status === 'Partial' && customer?.status === 'Partial') ||
        (status === 'Pending' && customer?.status === 'Pending')
      return matchesDate && matchesState && matchesStatus
    })

    return filtered.sort((left, right) => {
      const leftCustomer = customerById.get(left.customerId)?.name ?? ''
      const rightCustomer = customerById.get(right.customerId)?.name ?? ''
      const leftAgent = agentById.get(left.agentId)?.name ?? ''
      const rightAgent = agentById.get(right.agentId)?.name ?? ''
      if (sort === 'newest') return right.collectedAt.localeCompare(left.collectedAt)
      if (sort === 'oldest') return left.collectedAt.localeCompare(right.collectedAt)
      if (sort === 'amount-high') return right.amount - left.amount
      if (sort === 'amount-low') return left.amount - right.amount
      if (sort === 'customer') return leftCustomer.localeCompare(rightCustomer)
      if (sort === 'agent') return leftAgent.localeCompare(rightAgent)
      return (customerById.get(left.customerId)?.status ?? '').localeCompare(
        customerById.get(right.customerId)?.status ?? '',
      )
    })
  }, [records, customerById, agentById, fromDate, toDate, status, sort, includeReversed])

  function applyPreset(nextPreset: DatePreset) {
    setPreset(nextPreset)
    const range = getRange(nextPreset)
    setFromDate(range.from)
    setToDate(range.to)
  }

  const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'amount-high', label: 'Amount: high to low' },
    { value: 'amount-low', label: 'Amount: low to high' },
    { value: 'customer', label: 'Customer name' },
    ...(admin
      ? [
          { value: 'agent', label: 'Agent name' },
          { value: 'status', label: 'Customer status' },
        ]
      : []),
  ]

  return (
    <section className="history-section" aria-labelledby={admin ? 'admin-history-title' : 'agent-history-title'}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">COLLECTION ACTIVITY</p>
          <h2 id={admin ? 'admin-history-title' : 'agent-history-title'}>
            Previous records <span className="heading-count">{visibleRecords.length}</span>
          </h2>
        </div>
        <Select
          className="history-sort"
          aria-label="Sort collection records"
          value={sort}
          onChange={(event) => setSort(event.target.value as RecordSort)}
          options={sortOptions}
        />
      </div>
      <div className="history-filters">
        <fieldset className="date-presets">
          <legend className="visually-hidden">Quick date range</legend>
          {(
            [
              ['today', 'Today'],
              ['week', 'Last 7 days'],
              ['all', 'All dates'],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              variant={preset === value ? 'secondary' : 'ghost'}
              size="sm"
              aria-pressed={preset === value}
              onClick={() => applyPreset(value)}
            >
              {label}
            </Button>
          ))}
        </fieldset>
        <div className="date-range-fields">
          <Input
            label="From"
            type="date"
            value={fromDate}
            onChange={(event) => {
              setPreset('all')
              setFromDate(event.target.value)
            }}
          />
          <Input
            label="To"
            type="date"
            value={toDate}
            onChange={(event) => {
              setPreset('all')
              setToDate(event.target.value)
            }}
          />
        </div>
        <Select
          label="Record status"
          value={status}
          onChange={(event) => setStatus(event.target.value as RecordStatusFilter)}
          options={statusOptions}
        />
        <Checkbox
          label="Include reversed"
          description="Show entries marked as reversed"
          checked={includeReversed}
          onChange={(event) => setIncludeReversed(event.target.checked)}
        />
      </div>
      <div className={admin ? 'record-list has-agent-column' : 'record-list'}>
        <div className="record-head">
          <span>DATE / CUSTOMER</span>
          {admin && <span>AGENT</span>}
          <span>MODE</span>
          <span>STATUS</span>
          <span className="record-amount-label">AMOUNT</span>
          <span className="record-action-label">ACTION</span>
        </div>
        {visibleRecords.length > 0 ? (
          visibleRecords.map((record) => {
            const customer = customerById.get(record.customerId)
            const agent = agentById.get(record.agentId)
            const date = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(
              new Date(record.collectedAt),
            )
            return (
              <div className={`record-row ${record.state === 'reversed' ? 'is-reversed' : ''}`} key={record.id}>
                <div className="record-customer">
                  <strong>{customer?.name ?? 'Unknown customer'}</strong>
                  <span>
                    {date}
                    {record.note ? ` · ${record.note}` : ''}
                  </span>
                </div>
                {admin && <span className="record-agent">{agent?.name ?? 'Unknown agent'}</span>}
                <span className={`mode-badge mode-${record.mode.toLowerCase()}`}>{record.mode}</span>
                <div className="record-status">
                  <StatusBadge
                    status={record.state === 'reversed' ? 'reversed' : (customer?.status ?? record.statusAtCollection)}
                  />
                  {record.state === 'reversed' && <span className="record-state-label">Reversed</span>}
                </div>
                <strong className="record-amount numeric">{formatCurrency(record.amount)}</strong>
                <span className="record-action">
                  {record.state === 'active' && onReverse ? (
                    <Button variant="danger" size="sm" onClick={() => onReverse(record.id)}>
                      Reverse
                    </Button>
                  ) : (
                    <span className="record-state-label">{record.state === 'reversed' ? 'Reversed' : 'Recorded'}</span>
                  )}
                </span>
              </div>
            )
          })
        ) : (
          <div className="empty-state">
            <strong>No records in this range</strong>
            <span>Try a different date or status filter.</span>
          </div>
        )}
      </div>
    </section>
  )
}

export default CollectionHistory
