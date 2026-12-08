import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import Button from './common/Button'
import Input from './common/Input'
import Select from './common/Select'
import Textarea from './common/Textarea'
import type { CustomerLedgerEntry, LoanLedgerEntry, PaymentMode } from '../types/collection'

interface PaymentModalProps {
  customer: CustomerLedgerEntry
  loan: LoanLedgerEntry
  routeName: string
  onClose: () => void
  onSave: (payment: { amount: number; mode: PaymentMode; note: string }) => void
  formatAmount: (amount: number) => string
}

function PaymentModal({ customer, loan, routeName, onClose, onSave, formatAmount }: Readonly<PaymentModalProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<PaymentMode>('Cash')
  const [note, setNote] = useState('')
  const numericAmount = Number(amount)
  const amountIsValid = Number.isFinite(numericAmount) && numericAmount > 0 && numericAmount <= loan.balance

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!amountIsValid) return
    onSave({ amount: numericAmount, mode, note: note.trim() })
  }

  return (
    <dialog ref={dialogRef} className="payment-dialog" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <button type="button" className="dialog-backdrop-button" tabIndex={-1} aria-label="Close payment form" onClick={onClose} />
      <section className="payment-sheet" aria-labelledby="payment-title">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-heading">
          <div>
            <p className="eyebrow">RECORD COLLECTION</p>
            <h2 id="payment-title">Save payment</h2>
          </div>
          <Button type="button" variant="outline" size="sm" className="icon-button" onClick={onClose} aria-label="Close payment form">
            <span aria-hidden="true">×</span>
          </Button>
        </div>
        <div className="payment-customer">
          <span className="customer-avatar" aria-hidden="true">
            {customer.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
          </span>
          <span>
            <strong>{customer.name}</strong>
            <small>{routeName} · Balance {formatAmount(customer.balance)}</small>
          </span>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="amount-field-row">
            <Input
              id="payment-amount"
              label="Amount received"
              type="number"
              inputMode="decimal"
              min="1"
              max={loan.balance}
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              prefix="₹"
              error={amount && !amountIsValid ? `Enter an amount above ₹0 and no greater than ${formatAmount(loan.balance)}.` : undefined}
              helperText={loan.cadence === 'Daily' && loan.installmentLimit
                ? `Daily installment guidance: up to ${formatAmount(loan.installmentLimit)}. Enter the amount received manually.`
                : 'Enter the amount received manually; it cannot exceed the remaining loan balance.'}
              required
              autoFocus
            />
          </div>
          <Select
            label="Payment mode"
            value={mode}
            onChange={(event) => setMode(event.target.value as PaymentMode)}
            options={[{ value: 'Cash', label: 'Cash' }, { value: 'UPI', label: 'UPI' }]}
          />
          <Textarea
            id="payment-note"
            label="Note (optional)"
            maxLength={80}
            rows={3}
            placeholder="Add a short collection note"
            helperText="Visible in the previous records ledger."
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <Button className="button-save" type="submit" size="lg" fullWidth disabled={!amountIsValid}>
            Save Payment <span aria-hidden="true">→</span>
          </Button>
        </form>
      </section>
    </dialog>
  )
}

export default PaymentModal