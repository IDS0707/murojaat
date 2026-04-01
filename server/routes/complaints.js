import { Router } from 'express'
import { randomUUID } from 'crypto'
import { db } from '../db.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// POST /api/complaints
router.post('/', requireAuth, (req, res) => {
  try {
    if (req.user.role !== 'user') return res.status(403).json({ message: "Ruxsat yo'q." })
    const { category, viloyat, tuman, kocha, title, description } = req.body
    if (!category?.trim() || !title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "Majburiy maydonlarni to'ldiring." })
    }
    if (title.trim().length < 5) {
      return res.status(400).json({ message: "Sarlavha kamida 5 ta belgidan iborat bo'lishi kerak." })
    }
    const id = randomUUID()
    db.prepare(
      `INSERT INTO complaints (id, user_id, category, viloyat, tuman, kocha, title, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, req.user.id, category.trim(), (viloyat||'').trim(), (tuman||'').trim(), (kocha||'').trim(), title.trim(), description.trim())
    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id)
    return res.status(201).json({ complaint })
  } catch (err) {
    console.error('Create complaint error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// GET /api/complaints/mine
router.get('/mine', requireAuth, (req, res) => {
  try {
    if (req.user.role !== 'user') return res.status(403).json({ message: "Ruxsat yo'q." })
    const complaints = db.prepare(
      'SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id)
    return res.json({ complaints })
  } catch (err) {
    console.error('Get my complaints error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// GET /api/complaints — admin uchun barcha murojaatlar
router.get('/', requireAdmin, (req, res) => {
  try {
    const complaints = db.prepare(
      `SELECT c.*, u.full_name AS user_full_name, u.phone AS user_phone
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    ).all()
    return res.json({ complaints })
  } catch (err) {
    console.error('Get all complaints error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

// PUT /api/complaints/:id/resolve
router.put('/:id/resolve', requireAdmin, (req, res) => {
  try {
    const { id } = req.params
    const { reply, status } = req.body
    if (!reply?.trim()) return res.status(400).json({ message: 'Javob matnini kiriting.' })
    const newStatus = status === 'rejected' ? 'rejected' : 'done'
    const info = db.prepare(
      `UPDATE complaints SET status = ?, admin_reply = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(newStatus, reply.trim(), id)
    if (info.changes === 0) return res.status(404).json({ message: 'Murojaat topilmadi.' })
    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id)
    return res.json({ complaint })
  } catch (err) {
    console.error('Resolve complaint error:', err.message)
    return res.status(500).json({ message: 'Server xatosi.' })
  }
})

export default router
