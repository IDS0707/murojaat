// ─── Keys ────────────────────────────────────────────────────────────────────
const USERS_KEY = 'xmp_users'
const COMPLAINTS_KEY = 'xmp_complaints'
const CURRENT_USER_KEY = 'xmp_current_user'
const ADMIN_CREDS_KEY = 'xmp_admin_creds'

// ─── Admin credentials ────────────────────────────────────────────────────────
const ADMIN_DEFAULTS = { login: 'admin', password: 'admin123' }

export function getAdminCredentials() {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_CREDS_KEY)) || ADMIN_DEFAULTS
  } catch {
    return ADMIN_DEFAULTS
  }
}

export function updateAdminCredentials({ login, password }) {
  localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify({ login: login.trim(), password }))
}

export function adminLogin({ login, password }) {
  const creds = getAdminCredentials()
  if (login.trim() === creds.login && password === creds.password) {
    const adminUser = { id: 'admin', full_name: 'Administrator', role: 'admin' }
    setCurrentUser(adminUser)
    return { success: true, user: adminUser }
  }
  return { success: false, message: "Login yoki parol noto'g'ri." }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

// ─── Users ───────────────────────────────────────────────────────────────────
export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || []
  } catch {
    return []
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function registerUser({ full_name, phone, password }) {
  const users = getUsers()
  if (users.find((u) => u.phone === phone)) {
    return { success: false, message: "Bu telefon raqami allaqachon ro'yxatdan o'tgan." }
  }
  const newUser = {
    id: generateId(),
    full_name: full_name.trim(),
    phone: phone.trim(),
    password,
    role: 'user',
  }
  saveUsers([...users, newUser])
  return { success: true, user: newUser }
}

export function loginUser({ phone, password }) {
  const users = getUsers()
  const user = users.find((u) => u.phone === phone && u.password === password)
  if (!user) {
    return { success: false, message: "Telefon raqami yoki parol noto'g'ri." }
  }
  setCurrentUser(user)
  return { success: true, user }
}

// ─── Session ──────────────────────────────────────────────────────────────────
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null
  } catch {
    return null
  }
}

export function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
}

export function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY)
}

export function updateCurrentUserProfile({ full_name, phone, currentPassword, newPassword }) {
  const current = getCurrentUser()
  if (!current || current.role === 'admin') return { success: false, reason: 'not_allowed' }
  const users = getUsers()
  const idx = users.findIndex((u) => u.id === current.id)
  if (idx === -1) return { success: false, reason: 'not_found' }

  if (full_name !== undefined) {
    if (!full_name.trim() || full_name.trim().length < 2) return { success: false, reason: 'name_short' }
    users[idx].full_name = full_name.trim()
  }
  if (phone !== undefined) {
    const conflict = users.find((u) => u.phone === phone.trim() && u.id !== current.id)
    if (conflict) return { success: false, reason: 'phone_taken' }
    users[idx].phone = phone.trim()
  }
  if (newPassword !== undefined) {
    if (users[idx].password !== currentPassword) return { success: false, reason: 'wrong_pass' }
    if (newPassword.length < 4) return { success: false, reason: 'pass_short' }
    users[idx].password = newPassword
  }

  saveUsers(users)
  const updated = { ...current }
  if (full_name !== undefined) updated.full_name = users[idx].full_name
  if (phone !== undefined) updated.phone = users[idx].phone
  setCurrentUser(updated)
  return { success: true }
}

// ─── Complaints ───────────────────────────────────────────────────────────────
export function getComplaints() {
  try {
    return JSON.parse(localStorage.getItem(COMPLAINTS_KEY)) || []
  } catch {
    return []
  }
}

function saveComplaints(complaints) {
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints))
}

export function getUserComplaints(userId) {
  return getComplaints().filter((c) => c.user_id === userId)
}

export function addComplaint({ user_id, category, viloyat, tuman, kocha, title, description }) {
  const complaint = {
    id: generateId(),
    user_id,
    category: category.trim(),
    viloyat: (viloyat || '').trim(),
    tuman: (tuman || '').trim(),
    kocha: (kocha || '').trim(),
    title: title.trim(),
    description: description.trim(),
    status: 'new',
    admin_reply: '',
    created_at: new Date().toISOString(),
  }
  saveComplaints([...getComplaints(), complaint])
  return complaint
}

export function resolveComplaint(id, admin_reply) {
  const complaints = getComplaints()
  const idx = complaints.findIndex((c) => c.id === id)
  if (idx === -1) return false
  complaints[idx].status = 'done'
  complaints[idx].admin_reply = admin_reply.trim()
  saveComplaints(complaints)
  return true
}
