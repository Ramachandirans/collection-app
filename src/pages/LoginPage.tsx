import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { useAuth } from '../features/auth/AuthContext'
import { authSchema } from '../schemas/authSchema'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobile, setMobile] = useState('')
  const [pin, setPin] = useState('')
  const [errors, setErrors] = useState<{ mobile?: string; pin?: string }>({})

  if (isAuthenticated) return <Navigate to="/" replace />

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = authSchema.safeParse({ mobile, pin })
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors
      setErrors({
        mobile: fieldErrors.mobile?.[0],
        pin: fieldErrors.pin?.[0],
      })
      return
    }
    setErrors({})
    if (!login(result.data.mobile, result.data.pin)) return
    const state = location.state as { from?: string } | null
    navigate(state?.from ?? '/', { replace: true })
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span>R</span>
          <div>
            <strong>RouteLedger</strong>
            <small>Owner workspace</small>
          </div>
        </div>
        <div className="login-heading">
          <p className="eyebrow">OWNER LOGIN</p>
          <h1 id="login-title">Good to see you</h1>
          <p>Sign in to continue.</p>
        </div>
        <form className="login-form" onSubmit={submit} noValidate>
          <Input
            id="login-mobile"
            className="login-mobile-input"
            label="Mobile Number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={mobile}
            onChange={(event) => {
              setMobile(event.target.value)
              if (errors.mobile) setErrors((current) => ({ ...current, mobile: undefined }))
            }}
            required
            error={errors.mobile}
          />
          <Input
            id="login-pin"
            className="login-pin-input"
            label="4-Digit PIN / Password"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            maxLength={4}
            placeholder="••••"
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, '').slice(0, 4))
              if (errors.pin) setErrors((current) => ({ ...current, pin: undefined }))
            }}
            required
            error={errors.pin}
          />
          <Button type="submit" size="lg" fullWidth>
            Sign In
          </Button>
        </form>
        <button
          type="button"
          className="demo-link"
          onClick={() => {
            setMobile('98765 10234')
            setPin('1234')
          }}
        >
          Fill Demo Credentials
        </button>
        <p className="request-access">
          Need an account?{' '}
          <button
            type="button"
            onClick={() => window.alert('Access request saved. Your administrator will contact you.')}
          >
            Request Access
          </button>
        </p>
      </section>
    </main>
  )
}
