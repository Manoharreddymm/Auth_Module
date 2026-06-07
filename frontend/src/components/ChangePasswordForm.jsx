import { useState } from 'react'
import { changePassword } from '../api'
import PasswordStrength from './PasswordStrength'

export default function ChangePasswordForm({ onClose }) {
  const [values,  setValues]  = useState({ current: '', newPwd: '' })
  const [errors,  setErrors]  = useState({})
  const [alert,   setAlert]   = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setAlert(null)
    const errs = {}
    if (!values.current) errs.current = 'Required.'
    if (values.newPwd.length < 8 || !/[A-Z]/.test(values.newPwd) || !/[a-z]/.test(values.newPwd) || !/\d/.test(values.newPwd))
      errs.newPwd = 'Min 8 chars with uppercase, lowercase and digit.'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      const token = localStorage.getItem('auth_token')
      const { status, data } = await changePassword(token, values.current, values.newPwd)
      if (status === 200) setAlert({ type: 'success', message: '✓ Password changed successfully.' })
      else                setAlert({ type: 'danger',  message: `✗ ${data.detail}` })
    } catch {
      setAlert({ type: 'danger', message: '✗ Cannot reach the server.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {alert && <div className={`alert ${alert.type}`}>{alert.message}</div>}

      <div className="form-group">
        <label>Current Password</label>
        <input type="password" value={values.current}
          onChange={e => setValues(v => ({ ...v, current: e.target.value }))}
          className={errors.current ? 'error' : ''} />
        {errors.current && <span className="field-error">{errors.current}</span>}
      </div>

      <div className="form-group">
        <label>New Password</label>
        <input type="password" value={values.newPwd}
          onChange={e => setValues(v => ({ ...v, newPwd: e.target.value }))}
          placeholder="Min 8 chars · upper · lower · digit"
          className={errors.newPwd ? 'error' : values.newPwd ? 'valid' : ''} />
        <PasswordStrength password={values.newPwd} />
        {errors.newPwd && <span className="field-error">{errors.newPwd}</span>}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
          {loading ? <><span className="spinner" />Saving…</> : 'Update Password'}
        </button>
        <button type="button" className="btn" onClick={onClose}
          style={{ flex: 1, background: 'var(--border)', color: 'var(--text)', marginTop: '0.4rem' }}>
          Cancel
        </button>
      </div>
    </form>
  )
}
