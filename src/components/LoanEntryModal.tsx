import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import Button from './common/Button'
import Input from './common/Input'
import Select from './common/Select'
import type { Customer, LoanDraft, PaymentCadence } from '../types/collection'
import { calculateDueDate, getTodayDate } from '../utils/loans'

interface LoanEntryModalProps {
  customer: Customer
  defaultCadence: PaymentCadence
  onClose: () => void
  onSave: (loan: LoanDraft) => void
}

function LoanEntryModal({ customer, defaultCadence, onClose, onSave }: Readonly<LoanEntryModalProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [principal, setPrincipal] = useState('')
  const [cadence, setCadence] = useState<PaymentCadence>(defaultCadence)
  const [installmentLimit, setInstallmentLimit] = useState('')
  const [durationDays, setDurationDays] = useState('')
  const [startDate, setStartDate] = useState(getTodayDate)
  const calculatedDueDate = calculateDueDate(startDate, Number(durationDays))

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const amount = Number(principal)
    const duration = Number(durationDays)
    const limit = installmentLimit ? Number(installmentLimit) : undefined
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(duration) || duration <= 0) return
    if (cadence === 'Daily' && (!limit || limit <= 0)) return
    onSave({ principal: amount, cadence, installmentLimit: cadence === 'Flexible' ? undefined : limit, durationDays: duration, startDate })
  }

  function calculateDuration() {
    const amount = Number(principal)
    const installment = Number(installmentLimit)
    if (amount > 0 && installment > 0) setDurationDays(String(Math.ceil(amount / installment)))
  }

  return (
    <dialog ref={dialogRef} className="entry-dialog" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <button type="button" className="dialog-backdrop-button" tabIndex={-1} aria-label="Close loan form" onClick={onClose} />
      <section className="entry-sheet" aria-labelledby="new-loan-title">
        <div className="sheet-heading">
          <div><p className="eyebrow">NEW LOAN PLAN</p><h2 id="new-loan-title">Lend to {customer.name}</h2></div>
          <Button variant="outline" size="sm" className="icon-button" onClick={onClose} aria-label="Close loan form">×</Button>
        </div>
        <form className="entry-form" onSubmit={submit}>
          <Input label="Loan principal" type="number" min="1" step="1" prefix="₹" value={principal} onChange={(event) => setPrincipal(event.target.value)} required />
          <Select label="Payment cadence" value={cadence} onChange={(event) => setCadence(event.target.value as PaymentCadence)} options={[{ value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }, { value: 'Monthly', label: 'Monthly' }, { value: 'Flexible', label: 'Flexible / whenever possible' }]} />
          {cadence !== 'Flexible' && <Input label={cadence === 'Daily' ? 'Default daily installment limit (required)' : 'Suggested installment (optional)'} type="number" min="1" step="1" prefix="₹" value={installmentLimit} onChange={(event) => setInstallmentLimit(event.target.value)} required={cadence === 'Daily'} helperText={cadence === 'Daily' ? 'This is a guidance limit, not a payment prefill.' : 'Leave blank when the amount varies.'} />}
          <div className="entry-split-fields">
            <Input label="Duration (days)" type="number" min="1" step="1" value={durationDays} onChange={(event) => setDurationDays(event.target.value)} required />
            <Input label="Start / disbursement date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required />
          </div>
          <div className="due-date-preview"><span>Calculated due date</span><strong>{calculatedDueDate || 'Enter a start date and duration'}</strong></div>
          {cadence !== 'Flexible' && installmentLimit && <Button type="button" variant="outline" size="sm" onClick={calculateDuration}>Calculate days from installment</Button>}
          <div className="entry-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" size="lg">Create loan</Button></div>
        </form>
      </section>
    </dialog>
  )
}

export default LoanEntryModal