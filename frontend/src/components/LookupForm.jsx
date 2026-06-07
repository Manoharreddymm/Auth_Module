import { useState } from 'react'
import { getUserById } from '../api'
import Alert from './Alert'
import UserProfile from './UserProfile'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function LookupForm() {
  const [userId,  setUserId]  = useState('')
  const [idError, setIdError] = useState('')
  const [alert,   setAlert]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [user,    setUser]    = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setAlert(null)
    setUser(null)
    setIdError('')

    const id = userId.trim()
    if (!UUID_RE.test(id)) {
      setIdError('Enter a valid UUID (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx).')
      return
    }

    setLoading(true)
    try {
      const { status, data } = await getUserById(id)
      if (status === 200) {
        setUser(data)
      } else if (status === 404) {
        setAlert({ type: 'danger', message: '✗ No user found with that ID.' })
      } else {
        setAlert({ type: 'danger', message: `✗ ${data.detail || 'Something went wrong.'}` })
      }
    } catch {
      setAlert({ type: 'danger', message: '✗ Cannot reach the server. Make sure the API is running.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <Alert type={alert?.type} message={alert?.message} />

        <div className="form-group">
          <label htmlFor="lookup-id">User UUID</label>
          <input
            id="lookup-id"
            type="text"
            value={userId}
            onChange={e => { setUserId(e.target.value); setIdError('') }}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            className={idError ? 'error' : userId ? 'valid' : ''}
          />
          {idError && <span className="field-error">{idError}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <><span className="spinner" />Loading…</> : 'Fetch User'}
        </button>
      </form>

      {user && (
        <div style={{ marginTop: '1.4rem' }}>
          <UserProfile user={user} />
        </div>
      )}
    </>
  )
}
