import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import Button from './common/Button'
import Input from './common/Input'
import Select from './common/Select'
import Textarea from './common/Textarea'
import type { Agent, CustomerIntakeDraft, CustomerProofType, LoanDraft, PaymentCadence, ProofVerificationStatus, Route } from '../types/collection'
import { calculateDueDate, getTodayDate } from '../utils/loans'

interface CustomerEntryModalProps {
  agents: Agent[]
  routes: Route[]
  defaultAgentId: string
  defaultRouteId: string
  defaultCadence: PaymentCadence
  soloMode: boolean
  onClose: () => void
  onSave: (draft: CustomerIntakeDraft) => void
}

function CustomerEntryModal({ agents, routes, defaultAgentId, defaultRouteId, defaultCadence, soloMode, onClose, onSave }: Readonly<CustomerEntryModalProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [shopName, setShopName] = useState('')
  const [address, setAddress] = useState('')
  const [routeId, setRouteId] = useState(() => routes.some((route) => route.id === defaultRouteId) ? defaultRouteId : routes[0]?.id ?? '')
  const [agentId, setAgentId] = useState(defaultAgentId || agents.find((agent) => agent.active)?.id || '')
  const [principal, setPrincipal] = useState('')
  const [cadence, setCadence] = useState<PaymentCadence>(defaultCadence)
  const [installmentLimit, setInstallmentLimit] = useState('')
  const [durationDays, setDurationDays] = useState('')
  const [startDate, setStartDate] = useState(getTodayDate)
  const [notes, setNotes] = useState('')
  const [proofType, setProofType] = useState<CustomerProofType>('Aadhaar')
  const [proofNumber, setProofNumber] = useState('')
  const [proofVerificationStatus, setProofVerificationStatus] = useState<ProofVerificationStatus>('Pending')
  const [alternateName, setAlternateName] = useState('')
  const [alternatePhone, setAlternatePhone] = useState('')
  const [alternateAddress, setAlternateAddress] = useState('')
  const [alternateRelation, setAlternateRelation] = useState('')
  const [alternateNotes, setAlternateNotes] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const loanPrincipal = Number(principal)
    const duration = Number(durationDays)
    const limit = installmentLimit ? Number(installmentLimit) : undefined
    if (!Number.isFinite(loanPrincipal) || loanPrincipal <= 0 || !Number.isInteger(duration) || duration <= 0) return
    if (cadence === 'Daily' && (!limit || limit <= 0)) return
    onSave({
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        shopName: shopName.trim(),
        address: address.trim(),
        routeId,
        agentId,
        notes: notes.trim(),
        proof: { type: proofType, number: proofNumber.trim(), verificationStatus: proofVerificationStatus },
        alternateContact: {
          name: alternateName.trim(),
          phone: alternatePhone.trim(),
          address: alternateAddress.trim(),
          relation: alternateRelation.trim(),
          notes: alternateNotes.trim(),
        },
      },
      loan: { principal: loanPrincipal, cadence, installmentLimit: cadence === 'Flexible' ? undefined : limit, durationDays: duration, startDate } satisfies LoanDraft,
    })
  }

  function calculateDuration() {
    const amount = Number(principal)
    const installment = Number(installmentLimit)
    if (amount > 0 && installment > 0) setDurationDays(String(Math.ceil(amount / installment)))
  }

  const calculatedDueDate = calculateDueDate(startDate, Number(durationDays))

  return (
    <dialog ref={dialogRef} className="entry-dialog" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <button type="button" className="dialog-backdrop-button" tabIndex={-1} aria-label="Close new customer form" onClick={onClose} />
      <section className="entry-sheet" aria-labelledby="new-customer-title">
        <div className="sheet-heading">
          <div><p className="eyebrow">CUSTOMER DIRECTORY</p><h2 id="new-customer-title">Add a customer</h2></div>
          <Button variant="outline" size="sm" className="icon-button" onClick={onClose} aria-label="Close new customer form">×</Button>
        </div>
        <form className="entry-form" onSubmit={submit}>
          <Input label="Full name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
          <Input label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
          <Input label="Shop / business name" value={shopName} onChange={(event) => setShopName(event.target.value)} placeholder="Optional shop or trading name" />
          <Textarea label="Customer / shop address" rows={2} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Street, area, landmark" />
          <Select
            label="Route / area"
            value={routeId}
            onChange={(event) => {
              setRouteId(event.target.value)
              const route = routes.find((item) => item.id === event.target.value)
              if (!soloMode && route?.agentId) setAgentId(route.agentId)
            }}
            options={routes.map((route) => ({ value: route.id, label: route.name }))}
          />
          <Select label="Assigned agent" value={agentId} onChange={(event) => setAgentId(event.target.value)} options={agents.filter((agent) => agent.active).map((agent) => ({ value: agent.id, label: agent.name }))} disabled={soloMode && agents.length === 1} helperText={soloMode ? 'Prefilled with the active solo collector.' : undefined} />
          <fieldset className="entry-subsection loan-plan-fields">
            <legend>Initial loan plan</legend>
            <Input label="Loan principal" type="number" min="1" step="1" prefix="₹" value={principal} onChange={(event) => setPrincipal(event.target.value)} required />
            <Select label="Payment cadence" value={cadence} onChange={(event) => setCadence(event.target.value as PaymentCadence)} options={[{ value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }, { value: 'Monthly', label: 'Monthly' }, { value: 'Flexible', label: 'Flexible / whenever possible' }]} />
            {cadence !== 'Flexible' && <Input label={cadence === 'Daily' ? 'Default daily installment limit (required)' : 'Suggested installment (optional)'} type="number" min="1" step="1" prefix="₹" value={installmentLimit} onChange={(event) => setInstallmentLimit(event.target.value)} required={cadence === 'Daily'} helperText={cadence === 'Daily' ? 'Each daily collection must stay within the remaining balance.' : 'Leave blank when the amount varies.'} />}
            <div className="entry-split-fields">
              <Input label="Duration (days)" type="number" min="1" step="1" value={durationDays} onChange={(event) => setDurationDays(event.target.value)} required />
              <Input label="Start / disbursement date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required />
            </div>
            <div className="due-date-preview"><span>Calculated due date</span><strong>{calculatedDueDate || 'Enter a start date and duration'}</strong></div>
            {cadence !== 'Flexible' && installmentLimit && <Button type="button" variant="outline" size="sm" onClick={calculateDuration}>Calculate days from installment</Button>}
          </fieldset>
          <Textarea label="Notes (optional)" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Payment preferences or account notes" />
          <fieldset className="entry-subsection">
            <legend>Customer ID proof</legend>
            <div className="entry-split-fields">
              <Select label="Proof type" value={proofType} onChange={(event) => setProofType(event.target.value as CustomerProofType)} options={[{ value: 'Aadhaar', label: 'Aadhaar' }, { value: 'Voter ID', label: 'Voter ID' }, { value: 'PAN', label: 'PAN' }]} />
              <Select label="Verification" value={proofVerificationStatus} onChange={(event) => setProofVerificationStatus(event.target.value as ProofVerificationStatus)} options={[{ value: 'Pending', label: 'Pending' }, { value: 'Verified', label: 'Verified' }, { value: 'Rejected', label: 'Rejected' }]} />
            </div>
            <Input label="Proof number" value={proofNumber} onChange={(event) => setProofNumber(event.target.value)} placeholder="DEMO-000-AAD" helperText="Use a test placeholder only; avoid entering real ID numbers." />
          </fieldset>
          <fieldset className="entry-subsection">
            <legend>Alternate contact</legend>
            <div className="entry-split-fields">
              <Input label="Contact name" value={alternateName} onChange={(event) => setAlternateName(event.target.value)} placeholder="Optional backup contact" />
              <Input label="Contact phone" type="tel" value={alternatePhone} onChange={(event) => setAlternatePhone(event.target.value)} placeholder="Phone number" />
            </div>
            <div className="entry-split-fields">
              <Input label="Relation" value={alternateRelation} onChange={(event) => setAlternateRelation(event.target.value)} placeholder="For example, spouse" />
              <Textarea label="Contact address" rows={2} value={alternateAddress} onChange={(event) => setAlternateAddress(event.target.value)} placeholder="Alternate contact address" />
            </div>
            <Textarea label="Contact notes (optional)" rows={2} value={alternateNotes} onChange={(event) => setAlternateNotes(event.target.value)} placeholder="Best time or instructions to reach them" />
          </fieldset>
          <div className="entry-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" size="lg">Add customer</Button></div>
        </form>
      </section>
    </dialog>
  )
}

export default CustomerEntryModal