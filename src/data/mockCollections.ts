import type {
  Agent,
  CollectionRecord,
  Customer,
  CustomerProofType,
  LoanPlan,
  PaymentCadence,
  Route,
} from '../types/collection'

export const mockAgents: Agent[] = [
  {
    id: 'agent-riya',
    name: 'Karthikeyan P',
    phone: '98765 10234',
    address: '18, VOC Nagar, Gobichettipalayam',
    initials: 'KP',
    territory: 'Gobichettipalayam Market',
    routeId: 'route-central',
    routeIds: ['route-central'],
    joiningDate: '2024-06-12',
    active: true,
    notes: 'Handles the weekday market run.',
  },
  {
    id: 'agent-kabir',
    name: 'Senthilkumar R',
    phone: '98250 44821',
    address: '24, Sathy Road, Anthiyur',
    initials: 'SR',
    territory: 'Sathy Main Road',
    routeId: 'route-lakeside',
    routeIds: ['route-lakeside'],
    joiningDate: '2023-11-03',
    active: true,
    notes: 'Strong digital collection adoption.',
  },
  {
    id: 'agent-devika',
    name: 'Meenakshi S',
    phone: '98450 63218',
    address: '7, Bazaar Street, Nambiyur',
    initials: 'MS',
    territory: 'Nambiyur Bazaar',
    routeId: 'route-north',
    routeIds: ['route-north'],
    joiningDate: '2024-02-19',
    active: true,
    notes: 'Covers Nambiyur Bazaar and Bus Stand Road.',
  },
  {
    id: 'agent-imran',
    name: 'Murugesan A',
    phone: '98981 20567',
    address: '11, Avinashi Road, Punjai Puliampatti',
    initials: 'MA',
    territory: 'Punjai Puliampatti Bus Stand',
    routeId: 'route-west',
    routeIds: ['route-west'],
    joiningDate: '2022-09-26',
    active: true,
    notes: 'Experienced route lead.',
  },
  {
    id: 'agent-priya',
    name: 'Kavitha N',
    phone: '98470 11342',
    address: '32, Kallivalasu Road, Bhavani',
    initials: 'KN',
    territory: 'Bhavani Market',
    routeId: 'route-riverside',
    routeIds: ['route-riverside'],
    joiningDate: '2023-04-08',
    active: true,
    notes: 'Covers Bhavani Market and river road shops.',
  },
  {
    id: 'agent-arjun',
    name: 'Prakash V',
    phone: '98190 77231',
    address: '16, Mettur Road, Erode',
    initials: 'PV',
    territory: 'Avinashi Road',
    routeId: 'route-south',
    routeIds: ['route-south'],
    joiningDate: '2025-01-15',
    active: true,
    notes: 'Recently expanded to Perundurai and Avinashi Road.',
  },
  {
    id: 'agent-leena',
    name: 'Anandhi T',
    phone: '98300 51920',
    address: '9, Puliyampatti Road, Sathyamangalam',
    initials: 'AT',
    territory: 'Sathyamangalam Bazaar',
    routeId: 'route-hillside',
    routeIds: ['route-hillside'],
    joiningDate: '2024-08-01',
    active: true,
    notes: 'Covers Sathyamangalam Bazaar and nearby villages.',
  },
]

export const mockRoutes: Route[] = [
  { id: 'route-central', name: 'Gobichettipalayam Market', area: 'Court Road · VOC Nagar', agentId: 'agent-riya' },
  { id: 'route-lakeside', name: 'Sathy Main Road', area: 'Sathy Road · Anthiyur', agentId: 'agent-kabir' },
  { id: 'route-north', name: 'Nambiyur Bazaar', area: 'Bazaar Street · Bus Stand Road', agentId: 'agent-devika' },
  {
    id: 'route-west',
    name: 'Punjai Puliampatti Bus Stand',
    area: 'Avinashi Road · Old Bus Stand',
    agentId: 'agent-imran',
  },
  { id: 'route-riverside', name: 'Bhavani Market', area: 'River Road · Market Street', agentId: 'agent-priya' },
  { id: 'route-south', name: 'Avinashi Road', area: 'Mettur Road · Perundurai Gate', agentId: 'agent-arjun' },
  { id: 'route-hillside', name: 'Sathyamangalam Bazaar', area: 'Puliyampatti Road · Bazaar', agentId: 'agent-leena' },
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
  {
    id: 'cust-101',
    name: 'Selvaraj M',
    phone: '98765 43210',
    routeId: 'route-central',
    agentId: 'agent-riya',
    principal: 1800,
    notes: 'Prefers morning visits.',
  },
  {
    id: 'cust-102',
    name: 'Murugan K',
    phone: '98980 01201',
    routeId: 'route-central',
    agentId: 'agent-riya',
    principal: 2400,
    notes: 'Usually pays in two installments.',
  },
  {
    id: 'cust-103',
    name: 'Anandhi R',
    phone: '99874 42206',
    routeId: 'route-central',
    agentId: 'agent-riya',
    principal: 1600,
    notes: '',
  },
  {
    id: 'cust-201',
    name: 'Senthil M',
    phone: '98250 77164',
    routeId: 'route-lakeside',
    agentId: 'agent-kabir',
    principal: 2200,
    notes: '',
  },
  {
    id: 'cust-202',
    name: 'Lakshmi P',
    phone: '99091 34560',
    routeId: 'route-lakeside',
    agentId: 'agent-kabir',
    principal: 1800,
    notes: 'UPI preferred.',
  },
  {
    id: 'cust-203',
    name: 'Manikandan S',
    phone: '97244 10982',
    routeId: 'route-lakeside',
    agentId: 'agent-kabir',
    principal: 2100,
    notes: '',
  },
  {
    id: 'cust-301',
    name: 'Meenakshi V',
    phone: '98450 65012',
    routeId: 'route-north',
    agentId: 'agent-devika',
    principal: 3000,
    notes: '',
  },
  {
    id: 'cust-302',
    name: 'Arumugam T',
    phone: '99002 18743',
    routeId: 'route-north',
    agentId: 'agent-devika',
    principal: 1500,
    notes: 'Call before arrival.',
  },
  {
    id: 'cust-303',
    name: 'Farhana Begum',
    phone: '98860 23419',
    routeId: 'route-north',
    agentId: 'agent-devika',
    principal: 1900,
    notes: '',
  },
  {
    id: 'cust-401',
    name: 'Vasanthi K',
    phone: '98251 77320',
    routeId: 'route-west',
    agentId: 'agent-imran',
    principal: 2000,
    notes: '',
  },
  {
    id: 'cust-402',
    name: 'Rajesh Kumar',
    phone: '97277 18432',
    routeId: 'route-west',
    agentId: 'agent-imran',
    principal: 2500,
    notes: 'Consistent weekly payer.',
  },
  {
    id: 'cust-403',
    name: 'Asha Rani',
    phone: '98981 31006',
    routeId: 'route-west',
    agentId: 'agent-imran',
    principal: 1800,
    notes: '',
  },
  {
    id: 'cust-501',
    name: 'Mohanraj P',
    phone: '98470 22910',
    routeId: 'route-riverside',
    agentId: 'agent-priya',
    principal: 2600,
    notes: '',
  },
  {
    id: 'cust-502',
    name: 'Ishwarya S',
    phone: '98240 68122',
    routeId: 'route-riverside',
    agentId: 'agent-priya',
    principal: 2200,
    notes: 'Long-term customer.',
  },
  {
    id: 'cust-503',
    name: 'Karthik V',
    phone: '99250 43110',
    routeId: 'route-riverside',
    agentId: 'agent-priya',
    principal: 1750,
    notes: '',
  },
  {
    id: 'cust-601',
    name: 'Aarav Ravi',
    phone: '98190 77231',
    routeId: 'route-south',
    agentId: 'agent-arjun',
    principal: 2400,
    notes: '',
  },
  {
    id: 'cust-602',
    name: 'Thamarai Selvi',
    phone: '98202 45390',
    routeId: 'route-south',
    agentId: 'agent-arjun',
    principal: 1600,
    notes: 'Prefers UPI.',
  },
  {
    id: 'cust-603',
    name: 'Nithyanandan G',
    phone: '99870 61320',
    routeId: 'route-south',
    agentId: 'agent-arjun',
    principal: 2000,
    notes: '',
  },
  {
    id: 'cust-701',
    name: 'Sangeetha R',
    phone: '98110 24160',
    routeId: 'route-hillside',
    agentId: 'agent-leena',
    principal: 2800,
    notes: '',
  },
  {
    id: 'cust-702',
    name: 'Rohan Kumar',
    phone: '98300 51920',
    routeId: 'route-hillside',
    agentId: 'agent-leena',
    principal: 1800,
    notes: 'Pays consistently.',
  },
  {
    id: 'cust-703',
    name: 'Nirmala Devi',
    phone: '98743 22080',
    routeId: 'route-hillside',
    agentId: 'agent-leena',
    principal: 2100,
    notes: '',
  },
]

const shopTypes = [
  'Sri Murugan Traders',
  'Lakshmi Bakery & Tea Stall',
  'Kaveri Hardware',
  'Annapoorna Mess',
  'Vignesh Textiles',
]
const alternateNames = ['Asha Devi', 'Nikhil Raj', 'Kavya Shree', 'Rohan P', 'Mira Begum', 'Jayaram K', 'Kiran Kumar']
const relations = ['Spouse', 'Sibling', 'Parent', 'Business partner']
const proofTypes: CustomerProofType[] = ['Aadhaar', 'Voter ID', 'PAN']

export const mockCustomers: Customer[] = customerRecords.map((customer, index) => {
  const route = mockRoutes.find((item) => item.id === customer.routeId)
  const proofType = proofTypes[index % proofTypes.length]
  let proofCode = 'PAN'
  if (proofType === 'Aadhaar') proofCode = 'AAD'
  if (proofType === 'Voter ID') proofCode = 'VOT'
  let verificationStatus: 'Verified' | 'Pending' | 'Rejected' = 'Pending'
  if (index === 10) verificationStatus = 'Rejected'
  else if (index % 4 === 0) verificationStatus = 'Verified'
  const streetNumbers = [
    '12',
    '28',
    '45',
    '7',
    '19',
    '63',
    '31',
    '4',
    '22',
    '56',
    '14',
    '37',
    '9',
    '41',
    '18',
    '52',
    '26',
    '33',
    '15',
    '48',
    '6',
  ]
  const streetName = route?.area.split(' · ')[0] ?? 'Main Road'
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    routeId: customer.routeId,
    agentId: customer.agentId,
    notes: customer.notes,
    shopName: shopTypes[index % shopTypes.length],
    address: `${streetNumbers[index]}, ${streetName}, ${route?.name ?? 'Tamil Nadu'}, Tamil Nadu`,
    proof: {
      type: proofType,
      number: `SAMPLE-${String(index + 1).padStart(3, '0')}-${proofCode}-XXXX`,
      verificationStatus,
    },
    alternateContact: {
      name: alternateNames[index % alternateNames.length],
      phone: `90000 ${String(10001 + index).slice(-5)}`,
      address: `${streetNumbers[index]}, ${streetName}, ${route?.name ?? 'Tamil Nadu'}, Tamil Nadu`,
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
  {
    id: 'col-001',
    customerId: 'cust-101',
    agentId: 'agent-riya',
    amount: 900,
    mode: 'Cash',
    collectedAt: '2026-11-18T09:10:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-002',
    customerId: 'cust-101',
    agentId: 'agent-riya',
    amount: 900,
    mode: 'UPI',
    collectedAt: '2026-11-21T09:10:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
  },
  {
    id: 'col-003',
    customerId: 'cust-102',
    agentId: 'agent-riya',
    amount: 800,
    mode: 'UPI',
    collectedAt: '2026-11-20T09:35:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
    note: 'Morning visit',
  },
  {
    id: 'col-004',
    customerId: 'cust-102',
    agentId: 'agent-riya',
    amount: 400,
    mode: 'Cash',
    collectedAt: '2026-11-21T10:05:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-005',
    customerId: 'cust-201',
    agentId: 'agent-kabir',
    amount: 1000,
    mode: 'Cash',
    collectedAt: '2026-11-21T09:20:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-006',
    customerId: 'cust-202',
    agentId: 'agent-kabir',
    amount: 1800,
    mode: 'UPI',
    collectedAt: '2026-11-20T11:40:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
  },
  {
    id: 'col-007',
    customerId: 'cust-301',
    agentId: 'agent-devika',
    amount: 1200,
    mode: 'Cash',
    collectedAt: '2026-11-21T10:15:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-008',
    customerId: 'cust-302',
    agentId: 'agent-devika',
    amount: 900,
    mode: 'UPI',
    collectedAt: '2026-11-21T11:50:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-009',
    customerId: 'cust-401',
    agentId: 'agent-imran',
    amount: 700,
    mode: 'Cash',
    collectedAt: '2026-11-19T13:05:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-010',
    customerId: 'cust-401',
    agentId: 'agent-imran',
    amount: 300,
    mode: 'UPI',
    collectedAt: '2026-11-21T09:42:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-011',
    customerId: 'cust-402',
    agentId: 'agent-imran',
    amount: 2500,
    mode: 'UPI',
    collectedAt: '2026-11-21T10:30:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
    note: 'Paid in full',
  },
  {
    id: 'col-012',
    customerId: 'cust-501',
    agentId: 'agent-priya',
    amount: 1400,
    mode: 'UPI',
    collectedAt: '2026-11-17T09:25:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-013',
    customerId: 'cust-502',
    agentId: 'agent-priya',
    amount: 2200,
    mode: 'Cash',
    collectedAt: '2026-11-20T14:10:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
  },
  {
    id: 'col-014',
    customerId: 'cust-502',
    agentId: 'agent-priya',
    amount: 250,
    mode: 'UPI',
    collectedAt: '2026-11-20T14:16:00-05:30',
    state: 'reversed',
    statusAtCollection: 'Paid',
    note: 'Duplicate test entry',
  },
  {
    id: 'col-015',
    customerId: 'cust-601',
    agentId: 'agent-arjun',
    amount: 1200,
    mode: 'Cash',
    collectedAt: '2026-11-19T11:22:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-016',
    customerId: 'cust-602',
    agentId: 'agent-arjun',
    amount: 800,
    mode: 'UPI',
    collectedAt: '2026-11-21T12:06:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-017',
    customerId: 'cust-701',
    agentId: 'agent-leena',
    amount: 1400,
    mode: 'Cash',
    collectedAt: '2026-11-18T10:30:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-018',
    customerId: 'cust-701',
    agentId: 'agent-leena',
    amount: 700,
    mode: 'UPI',
    collectedAt: '2026-11-21T11:05:00-05:30',
    state: 'active',
    statusAtCollection: 'Partial',
  },
  {
    id: 'col-019',
    customerId: 'cust-702',
    agentId: 'agent-leena',
    amount: 1800,
    mode: 'UPI',
    collectedAt: '2026-11-21T12:20:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
  },
  {
    id: 'col-020',
    customerId: 'cust-103',
    agentId: 'agent-riya',
    amount: 300,
    mode: 'Cash',
    collectedAt: '2026-11-19T15:40:00-05:30',
    state: 'reversed',
    statusAtCollection: 'Pending',
    note: 'Voided test entry',
  },
]

const currentLoanCollections: CollectionRecord[] = rawCollections.map((record) => ({
  ...record,
  loanId: `loan-${record.customerId}`,
}))

export const mockCollections: CollectionRecord[] = [
  ...currentLoanCollections,
  {
    id: 'col-021',
    loanId: 'loan-cust-101-prior',
    customerId: 'cust-101',
    agentId: 'agent-riya',
    amount: 1200,
    mode: 'UPI',
    collectedAt: '2026-03-20T09:10:00-05:30',
    state: 'active',
    statusAtCollection: 'Paid',
    note: 'Previous plan settled',
  },
]
