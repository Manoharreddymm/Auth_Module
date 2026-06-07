import { useState, useEffect } from 'react'
import Header from './components/Header'
import RegisterForm from './components/RegisterForm'
import LoginForm from './components/LoginForm'
import ForgotPasswordForm from './components/ForgotPasswordForm'
import HomePage from './components/HomePage'

const USER_KEY = 'auth_user'

export default function App() {
  const [page,    setPage]    = useState('auth')   // 'auth' | 'home'
  const [authTab, setAuthTab] = useState('login')  // 'login' | 'register'
  const [user,    setUser]    = useState(null)

  // Restore session on page load
  useEffect(() => {
    const saved = localStorage.getItem(USER_KEY)
    if (saved) {
      setUser(JSON.parse(saved))
      setPage('home')
    }
  }, [])

  function handleLogin(userData, accessToken, refreshToken) {
    localStorage.setItem('auth_user', JSON.stringify(userData))
    localStorage.setItem('auth_token', accessToken)
    localStorage.setItem('refresh_token', refreshToken)
    setUser(userData)
    setPage('home')
  }

  function handleLogout() {
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
    setPage('auth')
    setAuthTab('login')
  }

  if (page === 'home') {
    return <HomePage user={user} onLogout={handleLogout} />
  }

//   return (
//     <div className="app">
//       <Header />
//       <main className="main">
//         <div className="card">
//           <h1 className="card-title">Welcome</h1>
//           <p className="card-sub">Sign in or create a new account.</p>

//           <div className="tabs">
//             <button
//               className={`tab-btn ${authTab === 'login' ? 'active' : ''}`}
//               onClick={() => setAuthTab('login')}
//             >
//               Sign In
//             </button>
//             <button
//               className={`tab-btn ${authTab === 'register' ? 'active' : ''}`}
//               onClick={() => setAuthTab('register')}
//             >
//               Register
//             </button>
//           </div>

//           {authTab === 'login'
//             ? <LoginForm onLogin={handleLogin} onGoRegister={() => setAuthTab('register')} />
//             : <RegisterForm onLogin={handleLogin} onGoLogin={() => setAuthTab('login')} />
//           }
//         </div>
//       </main>
//     </div>
//   )
// }
    return (
    <div className="app">
      <Header />
      <main className="main">
        <div className="card">
          <h1 className="card-title">Welcome</h1>
          <p className="card-sub">Sign in or create a new account.</p>

          {authTab !== 'forgot' && (
            <div className="tabs">
              <button
                className={`tab-btn ${authTab === 'login' ? 'active' : ''}`}
                onClick={() => setAuthTab('login')}
              >
                Sign In
              </button>
              <button
                className={`tab-btn ${authTab === 'register' ? 'active' : ''}`}
                onClick={() => setAuthTab('register')}
              >
                Register
              </button>
            </div>
          )}

          {authTab === 'login'    && <LoginForm    onLogin={handleLogin} onGoRegister={() => setAuthTab('register')} onForgot={() => setAuthTab('forgot')} />}
          {authTab === 'register' && <RegisterForm onLogin={handleLogin} onGoLogin={() => setAuthTab('login')} />}
          {authTab === 'forgot'   && <ForgotPasswordForm onGoLogin={() => setAuthTab('login')} />}
        </div>
      </main>
    </div>
  )
}