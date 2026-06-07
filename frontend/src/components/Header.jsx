import { useState, useEffect } from 'react'
import { checkHealth } from '../api'

const STATUS_LABEL = {
  checking: 'Checking API…',
  ok:       'API online',
  err:      'API unreachable',
}

export default function Header({ rightSlot }) {
  const [status, setStatus] = useState('checking')

  const ping = async () => {
    try { await checkHealth(); setStatus('ok') }
    catch { setStatus('err') }
  }

  useEffect(() => {
    ping()
    const id = setInterval(ping, 30_000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="header">
      <div className="logo">Auth<span>App</span></div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div className="health-badge">
          <div className={`health-dot ${status}`} />
          <span>{STATUS_LABEL[status]}</span>
        </div>
        {rightSlot}
      </div>
    </header>
  )
}
