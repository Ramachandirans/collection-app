import type { Agent, CollectionRecord, Customer, CustomerProofType, LoanPlan, PaymentCadence, Route } from '../types/collection'

export const mockAgents: Agent[] = [
  { id: 'agent-riya', name: 'Riya Nair', phone: '98765 10234', address: '12 Market Lane, Central district', initials: 'RN', territory: 'Central market', routeId: 'route-central', routeIds: ['route-central'], joiningDate: '2024-06-12', active: true, notes: 'Handles the weekday market run.' },
  { id: 'agent-kabir', name: 'Kabir Shah', phone: '98250 44821', address: '8 Lake View Road, East end', initials: 'KS', territory: 'Lakeside', routeId: 'route-lakeside', routeIds: ['route-lakeside'], joiningDate: '2023-11-03', active: true, notes: 'Strong digital collection adoption.' },
  { id: 'agent-devika', name: 'Devika Rao', phone: '98450 63218', address: '42 North Square, North district', initials: 'DR', territory: 'North district', routeId: 'route-north', routeIds: ['route-north'], joiningDate: '2024-02-19', active: true, notes: 'Covers North Square and Hill Road.' },
  { id: 'agent-imran', name: 'Imran Qureshi', phone: '98981 20567', address: '5 Old Town Street, West end', initials: 'IQ', territory: 'West end', routeId: 'route-west', routeIds: ['route-west'], joiningDate: '2022-09-26', active: true, notes: 'Experienced route lead.' },
  { id: 'agent-priya', name: 'Priya Menon', phone: '98470 11342', address: '19 River Walk, Riverside', initials: 'PM', territory: 'Riverside', routeId: 'route-riverside', routeIds: ['route-riverside'], joiningDate: '2023-04-08', active: true, notes: 'Riverside and Mill Quarter.' },
  { id: 'agent-arjun', name: 'Arjun Mehta', phone: '98190 77231', address: '27 Garden Lane, South square', initials: 'AM', territory: 'South square', routeId: 'route-south', routeIds: ['route-south'], joiningDate: '2025-01-15', active: true, notes: 'Recently expanded to Garden Lane.' },
  { id: 'agent-leena', name: 'Leena Das', phone: '98300 51920', address: '3 Orchard Road, Hill district', initials: 'LD', territory: 'Hill district', routeId: 'route-hillside', routeIds: ['route-hillside'], joiningDate: '2024-08-01', active: true, notes: 'Hill View and Orchard Road.' },
]

export const mockRoutes: Route[] = [
  { id: 'route-central', name: 'Central market', area: 'MG Road · Market lane', agentId: 'agent-riya' },
  { id: 'route-lakeside', name: 'Lakeside', area: 'Lake view · East end', agentId: 'agent-kabir' },
  { id: 'route-north', name: 'North district', area: 'North Square · Hill road', agentId: 'agent-devika' },
  { id: 'route-west', name: 'West end', area: 'Station Road · Old town', agentId: 'agent-imran' },
  { id: 'route-riverside', name: 'Riverside', area: 'River walk · Mill quarter', agentId: 'agent-priya' },
  { id: 'route-south', name: 'South square', area: 'Garden lane · South gate', agentId: 'agent-arjun' },
  { id: 'route-hillside', name: 'Hill district', area: 'Hill view · Orchard road', agentId: 'agent-leena' },
]

interface SeedCustomer {
  id: string
  name: string
  phone: string
  routeId: string
  agentId: string
  principal: number
  notes: string
}

const customerRecords: SeedCustomer[] = [
  { id: 'cust-101', name: 'Ananya Rao', phone: '98765 43210', routeId: 'route-central', agentId: 'agent-riya', principal: 1800, notes: 'Prefers morning visits.' },
  { id: 'cust-102', name: 'Vikas Shah', phone: '98980 01201', routeId: 'route-central', agentId: 'agent-riya', principal: 2400, notes: 'Usually pays in two installments.' },
  { id: 'cust-103', name: 'Meera Kulkarni', phone: '99874 42206', routeId: 'route-central', agentId: 'agent-riya', principal: 1600, notes: '' },
  { id: 'cust-201', name: 'Dev Patel', phone: '98250 77164', routeId: 'route-lakeside', agentId: 'agent-kabir', principal: 2200, notes: '' },
  { id: 'cust-202', name: 'Sana Merchant', phone: '99091 34560', routeId: 'route-lakeside', agentId: 'agent-kabir', principal: 1800, notes: 'UPI preferred.' },
  { id: 'cust-203', name: 'Harsh Desai', phone: '97244 10982', routeId: 'route-lakeside', agentId: 'agent-kabir', principal: 2100, notes: '' },
  { id: 'cust-301', name: 'Nisha Iyer', phone: '98450 65012', routeId: 'route-north', agentId: 'agent-devika', principal: 3000, notes: '' },
  { id: 'cust-302', name: 'Arjun Menon', phone: '99002 18743', routeId: 'route-north', agentId: 'agent-devika', principal: 1500, notes: 'Call before arrival.' },
  { id: 'cust-303', name: 'Farah Khan', phone: '98860 23419', routeId: 'route-north', agentId: 'agent-devika', principal: 1900, notes: '' },
  { id: 'cust-401', name: 'Zoya Ansari', phone: '98251 77320', routeId: 'route-west', agentId: 'agent-imran', principal: 2000, notes: '' },
  { id: 'cust-402', name: 'Rahul Parmar', phone: '97277 18432', routeId: 'route-west', agentId: 'agent-imran', principal: 2500, notes: 'Consistent weekly payer.' },
  { id: 'cust-403', name: 'Aditi Joshi', phone: '98981 31006', routeId: 'route-west', agentId: 'agent-imran', principal: 1800, notes: '' },
  { id: 'cust-501', name: 'Mohan Pillai', phone: '98470 22910', routeId: 'route-riverside', agentId: 'agent-priya', principal: 2600, notes: '' },
  { id: 'cust-502', name: 'Isha Mehta', phone: '98240 68122', routeId: 'route-riverside', agentId: 'agent-priya', principal: 2200, notes: 'Long-term customer.' },
  { id: 'cust-503', name: 'Kunal Shah', phone: '99250 43110', routeId: 'route-riverside', agentId: 'agent-priya', principal: 1750, notes: '' },
  { id: 'cust-601', name: 'Aarav Joshi', phone: '98190 77231', routeId: 'route-south', agentId: 'agent-arjun', principal: 2400, notes: '' },
  { id: 'cust-602', name: 'Tara Fernandes', phone: '98202 45390', routeId: 'route-south', agentId: 'agent-arjun', principal: 1600, notes: 'Prefers UPI.' },
  { id: 'cust-603', name: 'Nitin Bhat', phone: '99870 61320', routeId: 'route-south', agentId: 'agent-arjun', principal: 2000, notes: '' },
  { id: 'cust-701', name: 'Sonal Kapoor', phone: '98110 24160', routeId: 'route-hillside', agentId: 'agent-leena', principal: 2800, notes: '' },
  { id: 'cust-702', name: 'Rohan Dutta', phone: '98300 51920', routeId: 'route-hillside', agentId: 'agent-leena', principal: 1800, notes: 'Pays consistently.' },
  { id: 'cust-703', name: 'Neha Bose', phone: '98743 22080', routeId: 'route-hillside', agentId: 'agent-leena', principal: 2100, notes: '' },
]

const shopTypes = ['General Store', 'Home Goods', 'Corner Market', 'Family Grocers', 'Supply House']
const alternateNames = ['Asha Rao', 'Nikhil Shah', 'Kavya Kulkarni', 'Rohan Patel', 'Mira Merchant', 'Jay Desai', 'Kiran Iyer']
const relations = ['Spouse', 'Sibling', 'Parent', 'Business partner']
const proofTypes: CustomerProofType[] = ['Aadhaar', 'Voter ID', 'PAN']

export const mockCustomers: Customer[] = customerRecords.map((customer, index) => {
  const route = mockRoutes.find((item) => item.id === customer.routeId)
  const firstName = customer.name.split(' ')[0]
  const proofType = proofTypes[index % proofTypes.length]
  let proofCode = 'PAN'
  if (proofType === 'Aadhaar') proofCode = 'AAD'
  if (proofType === 'Voter ID') proofCode = 'VOT'
  let verificationStatus: 'Verified' | 'Pending' | 'Rejected' = 'Pending'
  if (index === 10) verificationStatus = 'Rejected'
  else if (index % 4 === 0) verificationStatus = 'Verified'
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    routeId: customer.routeId,
    agentId: customer.agentId,
    notes: customer.notes,
    shopName: `${firstName} ${shopTypes[index % shopTypes.length]}`,
    address: `${index + 11} ${route?.area ?? customer.routeId}`,
    proof: {
      type: proofType,
      number: `DEMO-${String(index + 1).padStart(3, '0')}-${proofCode}`,
      verificationStatus,
    },
    alternateContact: {
      name: alternateNames[index % alternateNames.length],
      phone: `90000 ${String(10001 + index).slice(-5)}`,
      address: `${index + 11} ${route?.area ?? customer.routeId}`,
      relation: relations[index % relations.length],
      notes: index % 3 === 0 ? 'Call if primary number is unavailable.' : '',
    },
  }
})

function addDays(date: string, days: number) {
  const result = new Date(`${date}T12:00:00`)
  result.setDate(result.getDate() + days)
  return result.toISOString().slice(0, 10)
}

const cadences: PaymentCadence[] = ['Daily', 'Weekly', 'Monthly', 'Flexible']

export const mockLoans: LoanPlan[] = customerRecords.map((customer, index) => {
  const cadence = cadences[index % cadences.length]
  let installmentLimit: number | undefined
  let durationDays = 120
  if (cadence === 'Daily') {
    installmentLimit = 100
    durationDays = Math.ceil(customer.principal / installmentLimit)
  } else if (cadence === 'Weekly') {
    installmentLimit = 400
    durationDays = 90
  } else if (cadence === 'Monthly') {
    installmentLimit = 1000
    durationDays = 180
  }
  const startDate = '2026-10-01'
  const isClosedSeed = ['cust-101', 'cust-202', 'cust-402', 'cust-502', 'cust-702'].includes(customer.id)
  return {
    id: `loan-${customer.id}`,
    customerId: customer.id,
    routeId: customer.routeId,
    agentId: customer.agentId,
    principal: customer.principal,
    cadence,
    installmentLimit,
    durationDays,
    startDate,
    dueDate: addDays(startDate, durationDays),
    status: isClosedSeed ? 'Closed' : 'Active',
    closedAt: isClosedSeed ? '2026-11-21T12:00:00.000Z' : undefined,
  }
})

mockLoans.push({
  id: 'loan-cust-101-prior',
  customerId: 'cust-101',
  routeId: 'route-central',
  agentId: 'agent-riya',
  principal: 1200,
  cadence: 'Monthly',
  installmentLimit: 300,
  durationDays: 180,
  startDate: '2025-10-01',
  dueDate: '2026-03-30',
  status: 'Closed',
  closedAt: '2026-03-20T12:00:00.000Z',
})

const rawCollections: Omit<CollectionRecord, 'loanId'>[] = [
  { id: 'col-001', customerId: 'cust-101', agentId: 'agent-riya', amount: 900, mode: 'Cash', collectedAt: '2026-11-18T09:10:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-002', customerId: 'cust-101', agentId: 'agent-riya', amount: 900, mode: 'UPI', collectedAt: '2026-11-21T09:10:00-05:30', state: 'active', statusAtCollection: 'Paid' },
  { id: 'col-003', customerId: 'cust-102', agentId: 'agent-riya', amount: 800, mode: 'UPI', collectedAt: '2026-11-20T09:35:00-05:30', state: 'active', statusAtCollection: 'Partial', note: 'Morning visit' },
  { id: 'col-004', customerId: 'cust-102', agentId: 'agent-riya', amount: 400, mode: 'Cash', collectedAt: '2026-11-21T10:05:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-005', customerId: 'cust-201', agentId: 'agent-kabir', amount: 1000, mode: 'Cash', collectedAt: '2026-11-21T09:20:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-006', customerId: 'cust-202', agentId: 'agent-kabir', amount: 1800, mode: 'UPI', collectedAt: '2026-11-20T11:40:00-05:30', state: 'active', statusAtCollection: 'Paid' },
  { id: 'col-007', customerId: 'cust-301', agentId: 'agent-devika', amount: 1200, mode: 'Cash', collectedAt: '2026-11-21T10:15:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-008', customerId: 'cust-302', agentId: 'agent-devika', amount: 900, mode: 'UPI', collectedAt: '2026-11-21T11:50:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-009', customerId: 'cust-401', agentId: 'agent-imran', amount: 700, mode: 'Cash', collectedAt: '2026-11-19T13:05:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-010', customerId: 'cust-401', agentId: 'agent-imran', amount: 300, mode: 'UPI', collectedAt: '2026-11-21T09:42:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-011', customerId: 'cust-402', agentId: 'agent-imran', amount: 2500, mode: 'UPI', collectedAt: '2026-11-21T10:30:00-05:30', state: 'active', statusAtCollection: 'Paid', note: 'Paid in full' },
  { id: 'col-012', customerId: 'cust-501', agentId: 'agent-priya', amount: 1400, mode: 'UPI', collectedAt: '2026-11-17T09:25:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-013', customerId: 'cust-502', agentId: 'agent-priya', amount: 2200, mode: 'Cash', collectedAt: '2026-11-20T14:10:00-05:30', state: 'active', statusAtCollection: 'Paid' },
  { id: 'col-014', customerId: 'cust-502', agentId: 'agent-priya', amount: 250, mode: 'UPI', collectedAt: '2026-11-20T14:16:00-05:30', state: 'reversed', statusAtCollection: 'Paid', note: 'Duplicate test entry' },
  { id: 'col-015', customerId: 'cust-601', agentId: 'agent-arjun', amount: 1200, mode: 'Cash', collectedAt: '2026-11-19T11:22:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-016', customerId: 'cust-602', agentId: 'agent-arjun', amount: 800, mode: 'UPI', collectedAt: '2026-11-21T12:06:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-017', customerId: 'cust-701', agentId: 'agent-leena', amount: 1400, mode: 'Cash', collectedAt: '2026-11-18T10:30:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-018', customerId: 'cust-701', agentId: 'agent-leena', amount: 700, mode: 'UPI', collectedAt: '2026-11-21T11:05:00-05:30', state: 'active', statusAtCollection: 'Partial' },
  { id: 'col-019', customerId: 'cust-702', agentId: 'agent-leena', amount: 1800, mode: 'UPI', collectedAt: '2026-11-21T12:20:00-05:30', state: 'active', statusAtCollection: 'Paid' },
  { id: 'col-020', customerId: 'cust-103', agentId: 'agent-riya', amount: 300, mode: 'Cash', collectedAt: '2026-11-19T15:40:00-05:30', state: 'reversed', statusAtCollection: 'Pending', note: 'Voided test entry' },
]

const currentLoanCollections: CollectionRecord[] = rawCollections.map((record) => ({
  ...record,
  loanId: `loan-${record.customerId}`,
}))

export const mockCollections: CollectionRecord[] = [
  ...currentLoanCollections,
  { id: 'col-021', loanId: 'loan-cust-101-prior', customerId: 'cust-101', agentId: 'agent-riya', amount: 1200, mode: 'UPI', collectedAt: '2026-03-20T09:10:00-05:30', state: 'active', statusAtCollection: 'Paid', note: 'Previous plan settled' },
]