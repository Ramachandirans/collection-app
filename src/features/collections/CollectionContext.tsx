import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { mockAgents, mockCollections, mockCustomers, mockLoans, mockRoutes } from '../../data/mockCollections'
import { deriveCustomerLedger, deriveLoanLedger } from '../../utils/collectionMetrics'
import type {
  CollectionRecord,
  Customer,
  CustomerIntakeDraft,
  LoanDraft,
  LoanLedgerEntry,
  PaymentMode,
  Route,
} from '../../types/collection'
import { calculateDueDate } from '../../utils/loans'

let generatedId = 0
function localId(prefix: string) {
  generatedId += 1
  return `${prefix}-${Date.now()}-${generatedId}`
}

interface CollectionState {
  routes: Route[]
  activeRoutes: Record<string, boolean>
  customers: ReturnType<typeof deriveCustomerLedger>
  loans: LoanLedgerEntry[]
  collections: CollectionRecord[]
  addCustomer: (draft: CustomerIntakeDraft) => void
  addLoan: (customerId: string, draft: LoanDraft) => void
  saveCollection: (loanId: string, amount: number, mode: PaymentMode, note: string) => void
  addRoute: (draft: { name: string; area: string; customerIds?: string[] }) => void
  updateRoute: (routeId: string, draft: { name: string; area: string; active: boolean }) => void
  assignCustomersToRoute: (routeId: string, customerIds: string[]) => void
}

const CollectionContext = createContext<CollectionState | null>(null)

export function CollectionProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [routes, setRoutes] = useState<Route[]>(mockRoutes)
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers)
  const [loans, setLoans] = useState(mockLoans)
  const [collections, setCollections] = useState<CollectionRecord[]>(mockCollections)
  const [activeRoutes, setActiveRoutes] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(mockRoutes.map((route) => [route.id, true])),
  )

  const loanLedger = useMemo(() => deriveLoanLedger(loans, collections), [loans, collections])
  const customerLedger = useMemo(
    () => deriveCustomerLedger(customers, loanLedger, collections),
    [customers, loanLedger, collections],
  )
  const owner = mockAgents[0]

  const value = useMemo<CollectionState>(
    () => ({
      routes,
      activeRoutes,
      customers: customerLedger,
      loans: loanLedger,
      collections,
      addCustomer: (draft) => {
        const id = localId('customer')
        const customer: Customer = { id, ...draft.customer, agentId: owner.id }
        const loan = {
          id: localId('loan'),
          customerId: id,
          agentId: owner.id,
          routeId: customer.routeId,
          ...draft.loan,
          dueDate: calculateDueDate(draft.loan.startDate, draft.loan.durationDays),
          status: 'Active' as const,
        }
        setCustomers((current) => [customer, ...current])
        setLoans((current) => [loan, ...current])
      },
      addLoan: (customerId, draft) => {
        const customer = customers.find((item) => item.id === customerId)
        if (!customer) return
        setLoans((current) => [
          {
            id: localId('loan'),
            customerId,
            agentId: owner.id,
            routeId: customer.routeId,
            ...draft,
            dueDate: calculateDueDate(draft.startDate, draft.durationDays),
            status: 'Active',
          },
          ...current,
        ])
      },
      saveCollection: (loanId, amount, mode, note) => {
        const loan = loanLedger.find((item) => item.id === loanId)
        if (!loan || amount <= 0 || amount > loan.balance) return
        setCollections((current) => [
          {
            id: localId('collection'),
            loanId,
            customerId: loan.customerId,
            agentId: owner.id,
            amount,
            mode,
            note: note || undefined,
            collectedAt: new Date().toISOString(),
            state: 'active',
            statusAtCollection: loan.balance === amount ? 'Paid' : 'Partial',
          },
          ...current,
        ])
      },
      addRoute: (draft) => {
        const id = localId('route')
        setRoutes((current) => [
          ...current,
          { id, name: draft.name.trim(), area: draft.area.trim(), agentId: owner.id },
        ])
        setActiveRoutes((current) => ({ ...current, [id]: true }))
        if (draft.customerIds?.length) {
          const selected = new Set(draft.customerIds)
          setCustomers((current) =>
            current.map((customer) => (selected.has(customer.id) ? { ...customer, routeId: id } : customer)),
          )
        }
      },
      updateRoute: (routeId, draft) => {
        setRoutes((current) =>
          current.map((route) =>
            route.id === routeId ? { ...route, name: draft.name.trim(), area: draft.area.trim() } : route,
          ),
        )
        setActiveRoutes((current) => ({ ...current, [routeId]: draft.active }))
      },
      assignCustomersToRoute: (routeId, customerIds) => {
        const selected = new Set(customerIds)
        setCustomers((current) =>
          current.map((customer) => {
            if (selected.has(customer.id)) return { ...customer, routeId }
            if (customer.routeId === routeId)
              return { ...customer, routeId: routes.find((route) => route.id !== routeId)?.id ?? customer.routeId }
            return customer
          }),
        )
      },
    }),
    [activeRoutes, collections, customerLedger, customers, loanLedger, owner.id, routes],
  )

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>
}

export function useCollectionState() {
  const context = useContext(CollectionContext)
  if (!context) throw new Error('useCollectionState must be used within CollectionProvider')
  return context
}
