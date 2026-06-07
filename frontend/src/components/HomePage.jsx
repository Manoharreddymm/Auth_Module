import { useState } from 'react'
import Header from './Header'
import UserProfile from './UserProfile'
import ChangePasswordForm from './ChangePasswordForm'
import { logoutUser } from '../api'

export default function HomePage({ user, onLogout }) {
  const [loggingOut,      setLoggingOut]      = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try { await logoutUser(localStorage.getItem('refresh_token')) } catch { /* best effort */ }
    onLogout()
  }

  return (
    <div className="app">
      <Header rightSlot={
        <button className="btn-logout" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Signing out…' : 'Sign Out'}
        </button>
      } />

      <main className="main">
        <div className="home-wrapper">

          <div className="welcome-banner">
            <div className="welcome-avatar">{(user.username || '?')[0].toUpperCase()}</div>
            <div>
              <h1 className="welcome-title">Welcome back, {user.username}!</h1>
              <p className="welcome-sub">You're signed in to your account.</p>
            </div>
          </div>

          <div className="card" style={{ maxWidth: 480 }}>
            <h2 className="section-title">Your Profile</h2>
            <UserProfile user={user} />
          </div>

          <div className="card" style={{ maxWidth: 480 }}>
            {showChangePassword
              ? <>
                  <h2 className="section-title">Change Password</h2>
                  <ChangePasswordForm onClose={() => setShowChangePassword(false)} />
                </>
              : <button className="btn btn-primary" style={{ marginTop: 0 }}
                  onClick={() => setShowChangePassword(true)}>
                  Change Password
                </button>
            }
          </div>

        </div>
      </main>
    </div>
  )
}
