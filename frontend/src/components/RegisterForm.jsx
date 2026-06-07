import { useState } from 'react'
import { registerUser, loginUser, verifyEmail, resendVerification } from '../api'
import Alert from './Alert'
import PasswordStrength from './PasswordStrength'

const USERNAME_RE = /^[a-zA-Z0-9_-]{3,100}$/

function validate({ email, username, password }) {
  const errors = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.email = 'Enter a valid email address.'
  if (!USERNAME_RE.test(username.trim()))
    errors.username = 'Username must be 3–100 chars: letters, digits, _ or -'
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password))
    errors.password = 'Min 8 characters with at least one uppercase, lowercase, and digit.'
  return errors
}

export default function RegisterForm({ onLogin, onGoLogin }) {
  const [step,      setStep]      = useState('register')  // 'register' | 'verify'
  const [values,    setValues]    = useState({ email: '', username: '', password: '' })
  const [errors,    setErrors]    = useState({})
  const [alert,     setAlert]     = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [code,      setCode]      = useState('')
  const [codeErr,   setCodeErr]   = useState('')
  const [resending, setResending] = useState(false)

  function handleChange(field, value) {
    setValues(v => ({ ...v, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  // ── Step 1: Register ──────────────────────────────────────
  async function handleRegister(e) {
    e.preventDefault()
    setAlert(null)
    const errs = validate(values)
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const { status, data } = await registerUser({
        email: values.email.trim(), username: values.username.trim(), password: values.password,
      })
      if (status === 201)      setStep('verify')
      else if (status === 409) setAlert({ type: 'danger', message: `✗ ${data.detail || 'Email or username already exists.'}` })
      else if (status === 422) {
        const msg = Array.isArray(data.detail) ? data.detail.map(d => d.msg).join('<br>') : data.detail
        setAlert({ type: 'danger', message: `✗ ${msg}` })
      } else setAlert({ type: 'danger', message: `✗ ${data.detail || 'Something went wrong.'}` })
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
        if (login.status === 200) onLogin(login.data.user, login.data.access_token, login.data.refresh_token)
        else { setAlert({ type: 'success', message: '✓ Email verified! Please sign in.' }); onGoLogin() }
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
          <label htmlFor="otp-code">Verification Code</label>
          <input
            id="otp-code"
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
          {loading ? <><span className="spinner" />Verifying…</> : 'Verify Email'}
        </button>

        <p className="form-footer">
          Didn't receive it?{' '}
          <button type="button" className="link-btn" onClick={handleResend} disabled={resending}>
            {resending ? 'Sending…' : 'Resend code'}
          </button>
          {' · '}
          <button type="button" className="link-btn" onClick={() => { setStep('register'); setCode('') }}>
            Go back
          </button>
        </p>
      </form>
    )
  }

  // ── Register Step ─────────────────────────────────────────
  return (
    <form onSubmit={handleRegister} noValidate>
      <Alert type={alert?.type} message={alert?.message} />

      <div className="form-group">
        <label htmlFor="reg-email">Email Address</label>
        <input id="reg-email" type="email" value={values.email}
          onChange={e => handleChange('email', e.target.value)}
          placeholder="you@example.com"
          className={errors.email ? 'error' : values.email ? 'valid' : ''} />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-username">Username</label>
        <input id="reg-username" type="text" value={values.username}
          onChange={e => handleChange('username', e.target.value)}
          placeholder="john_doe" maxLength={100}
          className={errors.username ? 'error' : values.username ? 'valid' : ''} />
        {errors.username && <span className="field-error">{errors.username}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reg-password">Password</label>
        <input id="reg-password" type="password" value={values.password}
          onChange={e => handleChange('password', e.target.value)}
          placeholder="Min 8 chars · upper · lower · digit"
          className={errors.password ? 'error' : values.password ? 'valid' : ''} />
        <PasswordStrength password={values.password} />
        {errors.password && <span className="field-error">{errors.password}</span>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? <><span className="spinner" />Creating account…</> : 'Create Account'}
      </button>

      <p className="form-footer">
        Already have an account?{' '}
        <button type="button" className="link-btn" onClick={onGoLogin}>Sign in</button>
      </p>
    </form>
  )
}
