import { useState, type FormEvent } from 'react'
import Button from '../components/common/Button'
import Checkbox from '../components/common/Checkbox'
import Input from '../components/common/Input'
import Select from '../components/common/Select'
import { superAdminOnboardingSchema } from '../schemas/superAdminSchema'

export default function SuperAdminPage() {
  const [ownerName, setOwnerName] = useState('')
  const [mobile, setMobile] = useState('')
  const [planName, setPlanName] = useState('')
  const [active, setActive] = useState(true)
  const [errors, setErrors] = useState<{ ownerName?: string; mobile?: string; planName?: string }>({})
  const [saved, setSaved] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = superAdminOnboardingSchema.safeParse({ ownerName, mobile, planName, active })
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors
      setErrors({
        ownerName: fieldErrors.ownerName?.[0],
        mobile: fieldErrors.mobile?.[0],
        planName: fieldErrors.planName?.[0],
      })
      setSaved(false)
      return
    }
    setErrors({})
    setSaved(true)
  }

  return (
    <section className="mvp-view">
      <div className="mvp-heading">
        <p className="eyebrow">SUPER ADMIN</p>
        <h1>Subscription & Onboarding</h1>
      </div>
      <form className="admin-placeholder onboarding-form" onSubmit={submit} noValidate>
        <strong>Owner onboarding</strong>
        <p>Configure the owner's subscription and account access.</p>
        <Input
          label="Owner name"
          value={ownerName}
          onChange={(event) => setOwnerName(event.target.value)}
          error={errors.ownerName}
          required
        />
        <Input
          label="Mobile number"
          type="tel"
          inputMode="tel"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          error={errors.mobile}
          required
        />
        <Select
          label="Subscription plan"
          value={planName}
          onChange={(event) => setPlanName(event.target.value)}
          error={errors.planName}
          options={[
            { value: '', label: 'Select a plan' },
            { value: 'Starter', label: 'Starter' },
            { value: 'Business', label: 'Business' },
            { value: 'Enterprise', label: 'Enterprise' },
          ]}
        />
        <Checkbox label="Subscription active" checked={active} onChange={(event) => setActive(event.target.checked)} />
        {saved && <p className="success-message">Owner account details are ready for activation.</p>}
        <Button type="submit">Add owner account</Button>
      </form>
    </section>
  )
}
