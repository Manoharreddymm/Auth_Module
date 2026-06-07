import { useState } from 'react'
import { loginUser, verifyEmail, resendVerification } from '../api'
import Alert from './Alert'

export default function LoginForm({ onLogin, onGoRegister, onForgot }) {
  const [step,      setStep]      = useState('login')   // 'login' | 'verify'
  const [values,    setValues]    = useState({ email: '', password: '' })
  const [errors,    setErrors]    = useState({})
  const [alert,     setAlert]     = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [code,      setCode]      = useState('')
  const [codeErr,   setCodeErr]   = useState('')
  const [resending, setResending] = useState(false)

  function handleChange(field, value) {
    setValues(v => ({ ...v, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
    setAlert(null)
  }

  // ── Step 1: Login ─────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    setAlert(null)
    const errs = {}
    if (!values.email.trim()) errs.email = 'Email is required.'
    if (!values.password)     errs.password = 'Password is required.'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const { status, data } = await loginUser({ email: values.email.trim(), password: values.password })
      if (status === 200) {
        onLogin(data.user, data.access_token, data.refresh_token)
      } else if (status === 403 && data.detail === 'email_not_verified') {
        setAlert({ type: 'info', message: 'Your email is not verified. We sent a 6-digit code to your email.' })
        setStep('verify')
      } else if (status === 401) {
        setAlert({ type: 'danger', message: '✗ Invalid email or password.' })
      } else {
        setAlert({ type: 'danger', message: `✗ ${data.detail || 'Something went wrong.'}` })
      }
    } catch {
      setAlert({ type: 'danger', message: '✗ Cannot reach the server.' })
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2: Verify OTP ────────────────────────────────────
  async function handleVerify(e) {
    e.preventDefault()
    setCodeErr('')
    if (code.length !== 6) { setCodeErr('Enter the 6-digit code from your email.'); return }

    setLoading(true)
    try {
      const { status, data } = await verifyEmail(code)
      if (status === 200) {
        const login = await loginUser({ email: values.email.trim(), password: values.password })
        if (login.status === 200) {
          onLogin(login.data.user, login.data.access_token, login.data.refresh_token)
        } else {
          setAlert({ type: 'success', message: '✓ Email verified! Please sign in.' })
          setStep('login')
          setCode('')
        }
      } else {
        setCodeErr(data.detail || 'Invalid or expired code. Try resending.')
      }
    } catch {
      setCodeErr('Cannot reach the server.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    try {
      await resendVerification(values.email.trim())
      setAlert({ type: 'info', message: 'A new code has been sent to your email.' })
    } catch { /* ignore */ } finally {
      setResending(false)
    }
  }

  // ── OTP Step ──────────────────────────────────────────────
  if (step === 'verify') {
    return (
      <form onSubmit={handleVerify} noValidate>
        <Alert type={alert?.type} message={alert?.message} />

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>We sent a 6-digit code to</p>
          <p style={{ fontWeight: 700, marginTop: '0.2rem' }}>{values.email}</p>
        </div>

        <div className="form-group">
          <label htmlFor="login-otp">Verification Code</label>
          <input
            id="login-otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setCodeErr('') }}
            placeholder="000000"
            className={codeErr ? 'error' : code.length === 6 ? 'valid' : ''}
            style={{ textAlign: 'center', fontSize: '1.8rem', letterSpacing: '0.5rem', fontWeight: 700 }}
          />
          {codeErr && <span className="field-error">{codeErr}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner" />Verifying…</> : 'Verify & Sign In'}
        </button>

        <p className="form-footer">
          Didn't receive it?{' '}
          <button type="button" className="link-btn" onClick={handleResend} disabled={resending}>
            {resending ? 'Sending…' : 'Resend code'}
          </button>
          {' · '}
          <button type="button" className="link-btn" onClick={() => { setStep('login'); setCode(''); setAlert(null) }}>
            Go back
          </button>
        </p>
      </form>
    )
  }

  // ── Login Step ────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} noValidate>
      <Alert type={alert?.type} message={alert?.message} />

      <div className="form-group">
        <label htmlFor="login-email">Email Address</label>
        <input id="login-email" type="email" value={values.email}
          onChange={e => handleChange('email', e.target.value)}
          placeholder="you@example.com"
          className={errors.email ? 'error' : ''} />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" value={values.password}
          onChange={e => handleChange('password', e.target.value)}
          placeholder="Your password"
          className={errors.password ? 'error' : ''} />
        {errors.password && <span className="field-error">{errors.password}</span>}
      </div>

      <div style={{ textAlign: 'right', marginTop: '-0.5rem', marginBottom: '1rem' }}>
        <button type="button" className="link-btn" onClick={onForgot}>Forgot password?</button>
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? <><span className="spinner" />Signing in…</> : 'Sign In'}
      </button>

      <p className="form-footer">
        Don't have an account?{' '}
        <button type="button" className="link-btn" onClick={onGoRegister}>Create one</button>
      </p>
    </form>
  )
}
