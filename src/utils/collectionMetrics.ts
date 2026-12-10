import type {
  Agent,
  AgentCollectionMetrics,
  CollectionRecord,
  Customer,
  CustomerLedgerEntry,
  LoanLedgerEntry,
  LoanPlan,
  ReliabilityTier,
} from '../types/collection'
import { getCollectionStatus } from '../types/collection'

function dateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

function getReliability(balance: number, totalDue: number, dueDate: string, payments: CollectionRecord[], today: Date) {
  const paymentCoverage = totalDue === 0 ? 1 : (totalDue - balance) / totalDue
  const timelyCount = payments.filter((payment) => payment.collectedAt.slice(0, 10) <= dueDate).length
  const punctuality = payments.length === 0 ? 0 : timelyCount / payments.length
  const activityPoints = Math.min(20, payments.length * 5)
  const overduePenalty = balance > 0 && dateKey(today) > dueDate ? 15 : 0
  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        paymentCoverage * 30 + (balance === 0 ? 25 : 0) + activityPoints + punctuality * 25 + 20 - overduePenalty,
      ),
    ),
  )
  let tier: ReliabilityTier = 'Needs Attention'
  if (score >= 85) tier = 'Top'
  else if (score >= 70) tier = 'Reliable'
  else if (score >= 50) tier = 'Average'
  return { score, tier }
}

export function deriveLoanLedger(loans: LoanPlan[], records: CollectionRecord[]): LoanLedgerEntry[] {
  return loans.map((loan) => {
    const activePayments = records.filter((record) => record.loanId === loan.id && record.state === 'active')
    const collected = activePayments.reduce((total, record) => total + record.amount, 0)
    return {
      ...loan,
      collected,
      balance: Math.max(0, loan.principal - collected),
      collectionCount: activePayments.length,
    }
  })
}

export function deriveCustomerLedger(
  customers: Customer[],
  loans: LoanLedgerEntry[],
  records: CollectionRecord[],
  today = new Date(),
): CustomerLedgerEntry[] {
  return customers.map((customer) => {
    const customerLoans = loans.filter((loan) => loan.customerId === customer.id)
    const activePayments = records.filter((record) => record.customerId === customer.id && record.state === 'active')
    const totalPrincipal = customerLoans.reduce((total, loan) => total + loan.principal, 0)
    const collected = customerLoans.reduce((total, loan) => total + loan.collected, 0)
    const balance = customerLoans.reduce((total, loan) => total + loan.balance, 0)
    const lastPayment = activePayments.reduce<CollectionRecord | null>((latest, record) => {
      if (!latest || record.collectedAt > latest.collectedAt) return record
      return latest
    }, null)
    const nextDueDate =
      customerLoans
        .filter((loan) => loan.status === 'Active' && loan.balance > 0)
        .map((loan) => loan.dueDate)
        .sort((left, right) => left.localeCompare(right))[0] ?? dateKey(today)
    const reliability = getReliability(balance, totalPrincipal, nextDueDate, activePayments, today)
    return {
      ...customer,
      loans: customerLoans,
      totalPrincipal,
      collected,
      balance,
      status: getCollectionStatus(balance, totalPrincipal),
      lastPayment,
      collectionCount: activePayments.length,
      reliabilityScore: reliability.score,
      reliabilityTier: reliability.tier,
    }
  })
}

export function getAgentCollectionMetrics(agentId: string, records: CollectionRecord[]): AgentCollectionMetrics {
  const activeRecords = records.filter((record) => record.agentId === agentId && record.state === 'active')
  const total = activeRecords.reduce((sum, record) => sum + record.amount, 0)
  const overall = records.filter((record) => record.state === 'active').reduce((sum, record) => sum + record.amount, 0)
  return {
    total,
    cash: activeRecords.filter((record) => record.mode === 'Cash').reduce((sum, record) => sum + record.amount, 0),
    upi: activeRecords.filter((record) => record.mode === 'UPI').reduce((sum, record) => sum + record.amount, 0),
    count: activeRecords.length,
    sharePercent: overall === 0 ? 0 : Math.round((total / overall) * 100),
  }
}

export function getAgentRanking(agents: Agent[], records: CollectionRecord[]) {
  return agents
    .map((agent) => ({ agent, metrics: getAgentCollectionMetrics(agent.id, records) }))
    .sort((left, right) => right.metrics.total - left.metrics.total)
}

export function getCustomerRanking(customers: CustomerLedgerEntry[]) {
  return [...customers].sort((left, right) => {
    if (right.reliabilityScore !== left.reliabilityScore) return right.reliabilityScore - left.reliabilityScore
    return left.balance - right.balance
  })
}
