const LEVELS = [
  { pct: 0,   label: '',          color: 'var(--border)'  },
  { pct: 20,  label: 'Very weak', color: 'var(--danger)'  },
  { pct: 40,  label: 'Weak',      color: 'var(--danger)'  },
  { pct: 60,  label: 'Fair',      color: 'var(--warn)'    },
  { pct: 80,  label: 'Good',      color: 'var(--warn)'    },
  { pct: 100, label: 'Strong',    color: 'var(--success)' },
]

function getStrength(password) {
  if (!password) return LEVELS[0]
  let score = 0
  if (password.length >= 8)        score++
  if (/[A-Z]/.test(password))      score++
  if (/[a-z]/.test(password))      score++
  if (/\d/.test(password))         score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return LEVELS[score] ?? LEVELS[4]
}

export default function PasswordStrength({ password }) {
  const { pct, label, color } = getStrength(password)

  return (
    <div className="pwd-strength">
      <div className="strength-bar">
        <div
          className="strength-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      {label && (
        <span className="strength-label" style={{ color }}>{label}</span>
      )}
    </div>
  )
}
