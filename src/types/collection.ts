export type Role = 'agent' | 'admin'
export type PaymentMode = 'Cash' | 'UPI'
export type PaymentCadence = 'Daily' | 'Weekly' | 'Monthly' | 'Flexible'
export type LoanStatus = 'Active' | 'Closed'
export type LoanStatusFilter = 'All' | LoanStatus
export type FinancialRange = 'weekly' | 'monthly' | 'yearly' | 'all' | 'custom'
export type CollectionStatus = 'Paid' | 'Partial' | 'Pending'
export type ReliabilityTier = 'Top' | 'Reliable' | 'Average' | 'Needs Attention'
export type CustomerProofType = 'Aadhaar' | 'Voter ID' | 'PAN'
export type ProofVerificationStatus = 'Verified' | 'Pending' | 'Rejected'
export type CustomerStatusFilter = 'All' | CollectionStatus
export type RecordStatusFilter = 'All' | 'Active' | 'Reversed' | CollectionStatus
export type RecordState = 'active' | 'reversed'
export type RecordSort = 'newest' | 'oldest' | 'amount-high' | 'amount-low' | 'customer' | 'agent' | 'status'
export type DatePreset = 'today' | 'week' | 'all'

export interface Agent {
  id: string
  name: string
  phone: string
  address: string
  initials: string
  territory: string
  routeId: string
  routeIds: string[]
  defaultRouteId?: string
  defaultCadence?: PaymentCadence
  joiningDate: string
  active: boolean
  notes: string
}

export interface Route {
  id: string
  name: string
  area: string
  agentId: string
}

export interface Customer {
  id: string
  name: string
  phone: string
  routeId: string
  agentId: string
  notes: string
  shopName: string
  address: string
  proof: CustomerProof
  alternateContact: AlternateContact
}

export interface CustomerProof {
  type: CustomerProofType
  number: string
  verificationStatus: ProofVerificationStatus
}

export interface AlternateContact {
  name: string
  phone: string
  address: string
  relation: string
  notes: string
}

export interface AgentDraft {
  name: string
  phone: string
  address: string
  routeIds: string[]
  joiningDate: string
  active: boolean
  notes: string
}

export interface CustomerDraft {
  name: string
  phone: string
  routeId: string
  agentId: string
  notes: string
  shopName: string
  address: string
  proof: CustomerProof
  alternateContact: AlternateContact
}

export interface CustomerIntakeDraft {
  customer: CustomerDraft
  loan: LoanDraft
}

export interface LoanDraft {
  principal: number
  cadence: PaymentCadence
  installmentLimit?: number
  durationDays: number
  startDate: string
}

export interface LoanPlan extends LoanDraft {
  id: string
  customerId: string
  routeId: string
  agentId: string
  dueDate: string
  status: LoanStatus
  closedAt?: string
}

export interface CollectionRecord {
  id: string
  loanId: string
  customerId: string
  agentId: string
  amount: number
  mode: PaymentMode
  collectedAt: string
  state: RecordState
  statusAtCollection: CollectionStatus
  note?: string
}

export type DailyCollection = CollectionRecord

export interface LoanLedgerEntry extends LoanPlan {
  collected: number
  balance: number
  collectionCount: number
}

export interface CustomerLedgerEntry extends Customer {
  loans: LoanLedgerEntry[]
  totalPrincipal: number
  collected: number
  balance: number
  status: CollectionStatus
  lastPayment: CollectionRecord | null
  collectionCount: number
  reliabilityScore: number
  reliabilityTier: ReliabilityTier
}

export interface AgentCollectionMetrics {
  total: number
  cash: number
  upi: number
  count: number
  sharePercent: number
}

export function getCollectionStatus(balance: number, principal: number): CollectionStatus {
  if (balance <= 0) return 'Paid'
  if (balance < principal) return 'Partial'
  return 'Pending'
}
