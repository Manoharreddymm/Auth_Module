function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function Badge({ color, children }) {
  return <span className={`badge badge-${color}`}>{children}</span>
}

function InfoItem({ label, children, wide }) {
  return (
    <div className={`info-item${wide ? ' info-item-wide' : ''}`}>
      <div className="info-label">{label}</div>
      <div className="info-value">{children}</div>
    </div>
  )
}

export default function UserProfile({ user, onReset }) {
  const initials = (user.username || '?')[0].toUpperCase()

  return (
    <div>
      <div className="profile-header">
        <div className="avatar">{initials}</div>
        <div>
          <div className="profile-name">{user.username}</div>
          <div className="profile-email">{user.email}</div>
        </div>
      </div>

      <div className="info-grid">
        <InfoItem label="User ID">
          <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{user.id}</span>
        </InfoItem>

        <InfoItem label="Role">
          <Badge color={user.role === 'admin' ? 'purple' : 'gray'}>{user.role}</Badge>
        </InfoItem>

        <InfoItem label="Status">
          <Badge color={user.is_active ? 'green' : 'gray'}>
            {user.is_active ? 'Active' : 'Inactive'}
          </Badge>
        </InfoItem>

        <InfoItem label="Verified">
          <Badge color={user.is_verified ? 'green' : 'gray'}>
            {user.is_verified ? 'Verified' : 'Not verified'}
          </Badge>
        </InfoItem>

        <InfoItem label="Registered" wide>
          {formatDate(user.created_at)}
        </InfoItem>
      </div>

      {onReset && (
        <button className="btn btn-primary" style={{ marginTop: '1.2rem' }} onClick={onReset}>
          Register Another Account
        </button>
      )}
    </div>
  )
}
