import { useState } from 'react'
import { forgotPassword, resetPassword } from '../api'
import Alert from './Alert'
import PasswordStrength from './PasswordStrength'

export default function ForgotPasswordForm({ onGoLogin }) {
  const [step,     setStep]     = useState('email')  // 'email' | 'reset'
  const [email,    setEmail]    = useState('')
  const [code,     setCode]     = useState('')
  const [newPwd,   setNewPwd]   = useState('')
  const [errors,   setErrors]   = useState({})
  const [alert,    setAlert]    = useState(null)
  const [loading,  setLoading]  = useState(false)

  // ── Step 1: Send OTP ──────────────────────────────────────
  async function handleSendCode(e) {
    e.preventDefault()
    setAlert(null)
    if (!email.trim()) { setErrors({ email: 'Email is required.' }); return }

    setLoading(true)
    try {
      await forgotPassword(email.trim())
      setAlert({ type: 'info', message: 'If that email exists, a 6-digit code has been sent.' })
      setStep('reset')
    } catch {
      setAlert({ type: 'danger', message: '✗ Cannot reach the server.' })
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2: Reset Password ────────────────────────────────
  async function handleReset(e) {
    e.preventDefault()
    setAlert(null)
    const errs = {}
    if (code.length !== 6) errs.code = 'Enter the 6-digit code from your email.'
    if (newPwd.length < 8 || !/[A-Z]/.test(newPwd) || !/[a-z]/.test(newPwd) || !/\d/.test(newPwd))
      errs.newPwd = 'Min 8 chars with uppercase, lowercase and digit.'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const { status, data } = await resetPassword(code, newPwd)
      if (status === 200) {
        setAlert({ type: 'success', message: '✓ Password reset successfully! You can now sign in.' })
        setTimeout(onGoLogin, 2000)
      } else {
        setErrors({ code: data.detail || 'Invalid or expired code.' })
      }
    } catch {
      setAlert({ type: 'danger', message: '✗ Cannot reach the server.' })
    } finally {
      setLoading(false)
    }
  }

  // ── Email Step ────────────────────────────────────────────
  if (step === 'email') {
    return (
      <form onSubmit={handleSendCode} noValidate>
        <Alert type={alert?.type} message={alert?.message} />
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.2rem' }}>
          Enter your email and we'll send you a reset code.
        </p>

        <div className="form-group">
          <label htmlFor="fp-email">Email Address</label>
          <input id="fp-email" type="email" value={email}
            onChange={e => { setEmail(e.target.value); setErrors({}) }}
            placeholder="you@example.com"
            className={errors.email ? 'error' : ''} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner" />Sending…</> : 'Send Reset Code'}
        </button>

        <p className="form-footer">
          <button type="button" className="link-btn" onClick={onGoLogin}>Back to Sign In</button>
        </p>
      </form>
    )
  }

  // ── Reset Step ────────────────────────────────────────────
  return (
    <form onSubmit={handleReset} noValidate>
      <Alert type={alert?.type} message={alert?.message} />

      <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Code sent to</p>
        <p style={{ fontWeight: 700, marginTop: '0.2rem' }}>{email}</p>
      </div>

      <div className="form-group">
        <label htmlFor="reset-code">6-Digit Code</label>
        <input id="reset-code" type="text" inputMode="numeric" maxLength={6}
          value={code}
          onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setErrors(v => ({ ...v, code: '' })) }}
          placeholder="000000"
          className={errors.code ? 'error' : code.length === 6 ? 'valid' : ''}
          style={{ textAlign: 'center', fontSize: '1.8rem', letterSpacing: '0.5rem', fontWeight: 700 }} />
        {errors.code && <span className="field-error">{errors.code}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="reset-pwd">New Password</label>
        <input id="reset-pwd" type="password" value={newPwd}
          onChange={e => { setNewPwd(e.target.value); setErrors(v => ({ ...v, newPwd: '' })) }}
          placeholder="Min 8 chars · upper · lower · digit"
          className={errors.newPwd ? 'error' : newPwd ? 'valid' : ''} />
        <PasswordStrength password={newPwd} />
        {errors.newPwd && <span className="field-error">{errors.newPwd}</span>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? <><span className="spinner" />Resetting…</> : 'Reset Password'}
      </button>

      <p className="form-footer">
        <button type="button" className="link-btn" onClick={() => setStep('email')}>Go back</button>
        {' · '}
        <button type="button" className="link-btn" onClick={onGoLogin}>Sign In</button>
      </p>
    </form>
  )
}
