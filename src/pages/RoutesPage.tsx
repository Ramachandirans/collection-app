import { useState, type FormEvent } from 'react'
import Button from '../components/common/Button'
import Checkbox from '../components/common/Checkbox'
import Input from '../components/common/Input'
import Textarea from '../components/common/Textarea'
import { useCollectionState } from '../features/collections/CollectionContext'
import type { Route } from '../types/collection'
import { routeSchema } from '../schemas/routeSchema'
import { MapPin, Plus, Pencil, Users, X } from 'lucide-react'

export default function RoutesPage() {
  const { routes, customers, activeRoutes, addRoute, updateRoute, assignCustomersToRoute } = useCollectionState()
  const [editor, setEditor] = useState<{
    route?: Route
    name: string
    area: string
    active: boolean
    customerIds: string[]
  } | null>(null)
  const [errors, setErrors] = useState<{ name?: string; area?: string }>({})

  function openNew() {
    setEditor({ name: '', area: '', active: true, customerIds: [] })
  }
  function openEdit(route: Route) {
    setEditor({
      route,
      name: route.name,
      area: route.area,
      active: activeRoutes[route.id] !== false,
      customerIds: customers.filter((customer) => customer.routeId === route.id).map((customer) => customer.id),
    })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor) return
    const result = routeSchema.safeParse(editor)
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors
      setErrors({ name: fieldErrors.name?.[0], area: fieldErrors.area?.[0] })
      return
    }
    setErrors({})
    if (editor.route) {
      updateRoute(editor.route.id, { name: result.data.name, area: result.data.area, active: result.data.active })
      assignCustomersToRoute(editor.route.id, editor.customerIds)
    } else {
      addRoute({ name: result.data.name, area: result.data.area, customerIds: editor.customerIds })
    }
    setEditor(null)
  }

  return (
    <section className="mvp-view">
      <div className="mvp-heading mvp-heading-actions">
        <div>
          <p className="eyebrow">YOUR ROUTES</p>
          <h1>Routes</h1>
        </div>
        <Button onClick={openNew}>
          <Plus size={16} aria-hidden="true" /> Add Route
        </Button>
      </div>
      <div className="route-grid">
        {routes.map((route) => {
          const count = customers.filter((customer) => customer.routeId === route.id).length
          const active = activeRoutes[route.id] !== false
          return (
            <article className="route-card" key={route.id}>
              <div className="route-card-heading">
                <div>
                  <h2>
                    <MapPin size={18} aria-hidden="true" /> {route.name}
                  </h2>
                  <p>{route.area || 'No area details'}</p>
                </div>
                <span className={active ? 'route-active' : 'route-inactive'}>{active ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="route-card-preview">
                <Users size={15} aria-hidden="true" />
                <span>
                  {customers
                    .filter((customer) => customer.routeId === route.id)
                    .slice(0, 3)
                    .map((customer) => customer.shopName || customer.name)
                    .join(' · ') || 'No customers assigned'}
                </span>
              </div>
              <div className="route-card-footer">
                <span>{count} customers</span>
                <Button variant="outline" onClick={() => openEdit(route)}>
                  Edit <Pencil size={14} aria-hidden="true" />
                </Button>
              </div>
            </article>
          )
        })}
      </div>
      {editor && (
        <div className="sheet-backdrop" role="presentation">
          <section className="route-editor" role="dialog" aria-modal="true" aria-labelledby="route-editor-title">
            <div className="sheet-top">
              <div>
                <p className="eyebrow">ROUTE DETAILS</p>
                <h2 id="route-editor-title">{editor.route ? 'Edit Route' : 'Add Route'}</h2>
              </div>
              <Button variant="ghost" onClick={() => setEditor(null)} aria-label="Close">
                <X size={16} aria-hidden="true" />
              </Button>
            </div>
            <form onSubmit={submit} noValidate>
              <Input
                label="Route name"
                value={editor.name}
                onChange={(event) =>
                  setEditor((current) => (current ? { ...current, name: event.target.value } : current))
                }
                required
                error={errors.name}
              />
              <Textarea
                label="Area / landmarks"
                value={editor.area}
                onChange={(event) =>
                  setEditor((current) => (current ? { ...current, area: event.target.value } : current))
                }
                rows={3}
                error={errors.area}
              />
              <Checkbox
                label="Active route"
                checked={editor.active}
                onChange={(event) =>
                  setEditor((current) => (current ? { ...current, active: event.target.checked } : current))
                }
              />
              <fieldset className="route-assignment-fieldset">
                <legend>
                  <Users size={16} aria-hidden="true" /> Assigned customers
                </legend>
                <div className="route-assignment-list">
                  {customers.map((customer) => {
                    const selected = editor.customerIds.includes(customer.id)
                    return (
                      <label className={`route-assignment-option ${selected ? 'is-selected' : ''}`} key={customer.id}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(event) => {
                            setEditor((current) => {
                              if (!current) return current
                              const customerIds = event.target.checked
                                ? [...current.customerIds, customer.id]
                                : current.customerIds.filter((id) => id !== customer.id)
                              return { ...current, customerIds }
                            })
                          }}
                        />
                        <span className="route-assignment-avatar">
                          {customer.name
                            .split(/\s+/)
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)}
                        </span>
                        <span>
                          <strong>{customer.shopName || customer.name}</strong>
                          <small>{customer.name}</small>
                        </span>
                        <span className="route-assignment-check" aria-hidden="true">
                          ✓
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <div className="route-editor-actions">
                <Button type="button" variant="ghost" onClick={() => setEditor(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Route</Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}
