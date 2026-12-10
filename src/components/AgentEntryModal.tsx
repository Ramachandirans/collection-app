import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import Button from './common/Button'
import Checkbox from './common/Checkbox'
import Input from './common/Input'
import Select from './common/Select'
import Textarea from './common/Textarea'
import type { AgentDraft, Route } from '../types/collection'

interface AgentEntryModalProps {
  routes: Route[]
  defaultRouteId: string
  onClose: () => void
  onSave: (agent: AgentDraft) => void
}

function AgentEntryModal({ routes, defaultRouteId, onClose, onSave }: Readonly<AgentEntryModalProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [routeId, setRouteId] = useState(defaultRouteId || routes[0]?.id || '')
  const [joiningDate, setJoiningDate] = useState('')
  const [active, setActive] = useState(true)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      routeIds: routeId ? [routeId] : [],
      joiningDate,
      active,
      notes: notes.trim(),
    })
  }

  return (
    <dialog
      ref={dialogRef}
      className="entry-dialog"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <button
        type="button"
        className="dialog-backdrop-button"
        tabIndex={-1}
        aria-label="Close new agent form"
        onClick={onClose}
      />
      <section className="entry-sheet" aria-labelledby="new-agent-title">
        <div className="sheet-heading">
          <div>
            <p className="eyebrow">TEAM DIRECTORY</p>
            <h2 id="new-agent-title">Add an agent</h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="icon-button"
            onClick={onClose}
            aria-label="Close new agent form"
          >
            ×
          </Button>
        </div>
        <form className="entry-form" onSubmit={submit}>
          <Input
            label="Full name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
          <Textarea
            label="Agent address"
            rows={2}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Street, area, landmark"
            required
          />
          <Select
            label="Assigned route"
            value={routeId}
            onChange={(event) => setRouteId(event.target.value)}
            options={routes.map((route) => ({ value: route.id, label: route.name }))}
            required
          />
          <Input
            label="Joining date"
            type="date"
            value={joiningDate}
            onChange={(event) => setJoiningDate(event.target.value)}
            required
          />
          <Checkbox
            label="Active agent"
            description="Available in collection assignment lists"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
          />
          <Textarea
            label="Notes (optional)"
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Route details or team notes"
          />
          <div className="entry-actions">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="lg">
              Add agent
            </Button>
          </div>
        </form>
      </section>
    </dialog>
  )
}

export default AgentEntryModal
