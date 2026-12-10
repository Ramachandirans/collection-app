import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import Button from './common/Button'
import Input from './common/Input'
import Select from './common/Select'
import Textarea from './common/Textarea'
import type { Agent } from '../types/collection'

interface RouteEntryModalProps {
  agents: Agent[]
  defaultAgentId: string
  soloMode: boolean
  onClose: () => void
  onSave: (route: { name: string; area: string; agentId: string }) => void
}

function RouteEntryModal({ agents, defaultAgentId, soloMode, onClose, onSave }: Readonly<RouteEntryModalProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [area, setArea] = useState('')
  const [agentId, setAgentId] = useState(defaultAgentId || agents[0]?.id || '')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({ name: name.trim(), area: area.trim(), agentId })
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
        aria-label="Close new route form"
        onClick={onClose}
      />
      <section className="entry-sheet" aria-labelledby="new-route-title">
        <div className="sheet-heading">
          <div>
            <p className="eyebrow">ADMIN ROUTE MANAGEMENT</p>
            <h2 id="new-route-title">Add a route</h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="icon-button"
            onClick={onClose}
            aria-label="Close new route form"
          >
            ×
          </Button>
        </div>
        <form className="entry-form" onSubmit={submit} noValidate>
          <Input
            label="Route name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="For example, East market"
            required
          />
          <Textarea
            label="Area / coverage"
            rows={2}
            value={area}
            onChange={(event) => setArea(event.target.value)}
            placeholder="Neighborhoods, streets, landmarks"
            required
          />
          <Select
            label="Assigned agent"
            value={agentId}
            onChange={(event) => setAgentId(event.target.value)}
            options={agents.map((agent) => ({ value: agent.id, label: agent.name }))}
            disabled={soloMode || agents.length === 1}
            helperText={soloMode || agents.length === 1 ? 'Assigned to the solo operator.' : undefined}
            required
          />
          <Textarea
            label="Route notes (optional)"
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Access notes or visit sequence"
          />
          <div className="entry-actions">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="lg">
              Add route
            </Button>
          </div>
        </form>
      </section>
    </dialog>
  )
}

export default RouteEntryModal
