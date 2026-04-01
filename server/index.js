import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'
import { db } from './db.js'
import authRouter from './routes/auth.js'
import complaintsRouter from './routes/complaints.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.join(__dirname, '.env') })

const app = express()
const PORT = process.env.PORT || 3001

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Bypass-Tunnel-Reminder'],
}))
app.use(express.json())

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter)
app.use('/api/complaints', complaintsRouter)

app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date() }))

// ── Database schema init ──────────────────────────────────────────────────────
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      full_name   TEXT NOT NULL,
      phone       TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role        TEXT NOT NULL DEFAULT 'user',
      created_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category    TEXT NOT NULL,
      viloyat     TEXT NOT NULL DEFAULT '',
      tuman       TEXT NOT NULL DEFAULT '',
      kocha       TEXT NOT NULL DEFAULT '',
      title       TEXT NOT NULL,
      description TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'new',
      admin_reply TEXT,
      created_at  TEXT DEFAULT (datetime('now')),
      updated_at  TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_settings (
      id            INTEGER PRIMARY KEY,
      login         TEXT NOT NULL DEFAULT 'admin',
      password_hash TEXT NOT NULL
    );
  `)
}

// ── Seed default admin ────────────────────────────────────────────────────────
function seedAdmin() {
  const row = db.prepare('SELECT id FROM admin_settings LIMIT 1').get()
  if (!row) {
    const login = process.env.ADMIN_LOGIN || 'admin'
    const password = process.env.ADMIN_PASSWORD || 'admin123'
    const hash = bcrypt.hashSync(password, 10)
    db.prepare('INSERT INTO admin_settings (login, password_hash) VALUES (?, ?)').run(login, hash)
    console.log(`✅ Boshlang'ich admin yaratildi: login="${login}"`)
  }
}

// ── Start ─────────────────────────────────────────────────────────────────────
function start() {
  try {
    initDb()
    seedAdmin()
    app.listen(PORT, () => {
      console.log(`🚀 Server ishga tushdi: http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Server ishga tushishda xato:', err)
    process.exit(1)
  }
}

start()
