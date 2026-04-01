import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'crypto'
import { db } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

function makeToken(user) {
  return jwt.sign(
    { id: user.id, full_name: user.full_name, phone: user.phone, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  )
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { full_name, phone, password } = req.body
    if (!full_name?.trim() || !phone?.trim() || !password) {
      return res.status(400).json({ message: "Barcha maydonlarni to'ldiring." })
    }
    if (password.length < 4) {
      return res.status(400).json({ message: "Parol kamida 4 ta belgidan iborat bo'lishi kerak." })
    }
    const exists = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone.trim())
    if (exists) {
      return res.status(409).json({ message: "Bu telefon raqami allaqachon ro'yxatdan o'tgan." })
    }
    const password_hash = bcrypt.hashSync(password, 10)
    const id = randomUUID()
    db.prepare(
      'INSERT INTO users (id, full_name, phone, password_hash) VALUES (?, ?, ?, ?)'
    ).run(id, full_name.trim(), phone.trim(), password_hash)
    const user = db.prepare('SELECT id, full_name, phone, role FROM users WHERE id = ?').get(id)
    return res.status(201).json({ user, token: makeToken(user) })
  } catch (err) {
    console.error('Register error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { phone, password } = req.body
    if (!phone?.trim() || !password) {
      return res.status(400).json({ message: "Barcha maydonlarni to'ldiring." })
    }
    const user = db.prepare('SELECT id, full_name, phone, role, password_hash FROM users WHERE phone = ?').get(phone.trim())
    if (!user) {
      return res.status(401).json({ message: "Telefon raqami yoki parol noto'g'ri." })
    }
    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ message: "Telefon raqami yoki parol noto'g'ri." })
    }
    const { password_hash, ...safeUser } = user
    return res.json({ user: safeUser, token: makeToken(safeUser) })
  } catch (err) {
    console.error('Login error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// POST /api/auth/admin/login
router.post('/admin/login', (req, res) => {
  try {
    const { login, password } = req.body
    if (!login?.trim() || !password) {
      return res.status(400).json({ message: "Barcha maydonlarni to'ldiring." })
    }
    const settings = db.prepare('SELECT * FROM admin_settings LIMIT 1').get()
    if (!settings || login.trim() !== settings.login) {
      return res.status(401).json({ message: "Login yoki parol noto'g'ri." })
    }
    if (!bcrypt.compareSync(password, settings.password_hash)) {
      return res.status(401).json({ message: "Login yoki parol noto'g'ri." })
    }
    const adminUser = { id: 'admin', full_name: 'Administrator', phone: '', role: 'admin' }
    return res.json({ user: adminUser, token: makeToken(adminUser) })
  } catch (err) {
    console.error('Admin login error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user })
})

// PUT /api/auth/profile
router.put('/profile', requireAuth, (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(403).json({ message: "Ruxsat yo'q." })
    }
    const { full_name, phone, currentPassword, newPassword } = req.body
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi.' })

    const sets = []
    const vals = []

    if (full_name !== undefined) {
      if (!full_name.trim() || full_name.trim().length < 2) {
        return res.status(400).json({ message: "Ism kamida 2 ta belgidan iborat bo'lishi kerak.", reason: 'name_short' })
      }
      sets.push('full_name = ?'); vals.push(full_name.trim())
    }
    if (phone !== undefined) {
      const conflict = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(phone.trim(), req.user.id)
      if (conflict) return res.status(409).json({ message: 'Bu telefon raqami allaqachon band.', reason: 'phone_taken' })
      sets.push('phone = ?'); vals.push(phone.trim())
    }
    if (newPassword !== undefined) {
      if (!currentPassword || !bcrypt.compareSync(currentPassword, user.password_hash)) {
        return res.status(403).json({ message: "Joriy parol noto'g'ri.", reason: 'wrong_pass' })
      }
      if (newPassword.length < 4) {
        return res.status(400).json({ message: "Parol kamida 4 ta belgidan iborat bo'lishi kerak.", reason: 'pass_short' })
      }
      sets.push('password_hash = ?'); vals.push(bcrypt.hashSync(newPassword, 10))
    }

    if (sets.length === 0) return res.status(400).json({ message: "O'zgarishlar yo'q." })
    vals.push(req.user.id)
    db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals)
    const updated = db.prepare('SELECT id, full_name, phone, role FROM users WHERE id = ?').get(req.user.id)
    return res.json({ user: updated })
  } catch (err) {
    console.error('Profile update error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// PUT /api/auth/admin/credentials
router.put('/admin/credentials', requireAuth, (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: "Ruxsat yo'q." })
    const { login, password } = req.body
    if (!login?.trim() || !password) return res.status(400).json({ message: "Barcha maydonlarni to'ldiring." })
    if (password.length < 4) return res.status(400).json({ message: "Parol kamida 4 ta belgidan iborat bo'lishi kerak." })
    db.prepare('UPDATE admin_settings SET login = ?, password_hash = ?').run(login.trim(), bcrypt.hashSync(password, 10))
    return res.json({ success: true })
  } catch (err) {
    console.error('Credentials update error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// GET /api/auth/users
router.get('/users', requireAuth, (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: "Ruxsat yo'q." })
    const users = db.prepare('SELECT id, full_name, phone, role, created_at FROM users ORDER BY created_at DESC').all()
    return res.json({ users })
  } catch (err) {
    console.error('Get users error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

export default router
