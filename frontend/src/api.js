const API = 'http://127.0.0.1:8000'

export async function checkHealth() {
  const res = await fetch(`${API}/health`, { signal: AbortSignal.timeout(4000) })
  if (!res.ok) throw new Error('unhealthy')
  return res.json()
}

export async function registerUser(payload) {
  const res = await fetch(`${API}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return { status: res.status, data: await res.json() }
}

export async function loginUser(payload) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return { status: res.status, data: await res.json() }
}

export async function logoutUser(refreshToken) {
  await fetch(`${API}/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
}

export async function refreshAccessToken(refreshToken) {
  const res = await fetch(`${API}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
  return { status: res.status, data: await res.json() }
}

export async function verifyEmail(token) {
  const res = await fetch(`${API}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
  return { status: res.status, data: await res.json() }
}

export async function resendVerification(email) {
  const res = await fetch(`${API}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return { status: res.status, data: await res.json() }
}

export async function forgotPassword(email) {
  const res = await fetch(`${API}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  return { status: res.status, data: await res.json() }
}

export async function resetPassword(token, newPassword) {
  const res = await fetch(`${API}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, new_password: newPassword }),
  })
  return { status: res.status, data: await res.json() }
}

export async function changePassword(accessToken, currentPassword, newPassword) {
  const res = await fetch(`${API}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  })
  return { status: res.status, data: await res.json() }
}