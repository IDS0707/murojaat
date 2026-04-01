// ── Token storage ─────────────────────────────────────────────────────────────
const TOKEN_KEY = 'xmp_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || null
}

export function saveToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

function getApiBase() {
  const envBase = (import.meta.env.VITE_API_BASE_URL || '').trim()
  if (envBase) return envBase.replace(/\/$/, '')

  const protocol = window.location.protocol
  if (protocol === 'http:' || protocol === 'https:') {
    return ''
  }

  // Android APK (file://) cannot use relative /api; route through local dev server.
  return 'http://localhost:3001'
}

const API_BASE = getApiBase()

// ── HTTP helper ───────────────────────────────────────────────────────────────
async function req(method, path, body) {
  const headers = { 'Content-Type': 'application/json', 'Bypass-Tunnel-Reminder': 'true' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await res.json()
  if (!res.ok) throw Object.assign(new Error(data.message || 'Server xatosi'), { reason: data.reason })
  return data
}

// ── API methods ───────────────────────────────────────────────────────────────
export const api = {
  // Auth
  register:              (body)        => req('POST', '/auth/register', body),
  login:                 (body)        => req('POST', '/auth/login', body),
  adminLogin:            (body)        => req('POST', '/auth/admin/login', body),
  getMe:                 ()            => req('GET',  '/auth/me'),
  updateProfile:         (body)        => req('PUT',  '/auth/profile', body),
  updateAdminCredentials:(body)        => req('PUT',  '/auth/admin/credentials', body),
  getUsers:              ()            => req('GET',  '/auth/users'),

  // Complaints
  createComplaint:       (body)        => req('POST', '/complaints', body),
  getMyComplaints:       ()            => req('GET',  '/complaints/mine'),
  getAllComplaints:       ()            => req('GET',  '/complaints'),
  resolveComplaint:      (id, reply, status)   => req('PUT',  `/complaints/${id}/resolve`, { reply, status }),
}
