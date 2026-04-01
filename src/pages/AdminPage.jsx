import { useState, useEffect } from 'react'
import { api } from '../utils/api'
import { useLanguage } from '../hooks/useLanguage'
import { useSettings } from '../hooks/useSettings'

const STATUS_CFG = {
  new:      { label: 'Yangi',           bg: '#FFF8E1', border: '#F9A825', text: '#E65100', dot: '#F9A825' },
  done:     { label: 'Bajarildi ✓',     bg: '#E8F5E9', border: '#388E3C', text: '#1B5E20', dot: '#388E3C' },
  rejected: { label: 'Qabul qilinmadi', bg: '#FEECEC', border: '#E53935', text: '#B71C1C', dot: '#E53935' },
}

function StatusBadge({ status }) {
  const c = STATUS_CFG[status] || STATUS_CFG.new
  return (
    <span
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded-full"
    >
      <span style={{ background: c.dot }} className="w-1.5 h-1.5 rounded-full inline-block" />
      {c.label}
    </span>
  )
}

function StatCard({ value, label, accent }) {
  return (
    <div
      style={{ background: '#FFFFFF', borderLeft: `4px solid ${accent}`, borderTop: '1px solid #DDE3ED', borderRight: '1px solid #DDE3ED', borderBottom: '1px solid #DDE3ED' }}
      className="p-4"
    >
      <p className="text-3xl font-bold" style={{ color: accent }}>{value}</p>
      <p className="text-[10px] uppercase tracking-widest mt-1" style={{ color: '#6B7A9A' }}>{label}</p>
    </div>
  )
}

export default function AdminPage() {
  const { t } = useLanguage()
  const { dark, toggleDark } = useSettings()
  const [activeTab, setActiveTab] = useState('complaints')
  const [complaints, setComplaints] = useState([])
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [reply, setReply] = useState('')
  const [replyError, setReplyError] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [search, setSearch] = useState('')

  // Credentials state
  const [credsForm, setCredsForm] = useState({ login: 'admin', password: '', confirm: '' })
  const [credsError, setCredsError] = useState('')
  const [credsSuccess, setCredsSuccess] = useState(false)
  const [credsSaving, setCredsSaving] = useState(false)

  async function load() {
    try {
      const [{ complaints: c }, { users: u }] = await Promise.all([api.getAllComplaints(), api.getUsers()])
      setComplaints(c)
      setUsers(u)
    } catch {}
  }

  useEffect(() => { load() }, [])

  const totalCount = complaints.length
  const newCount = complaints.filter((c) => c.status === 'new').length
  const doneCount = complaints.filter((c) => c.status === 'done').length

  const filtered = complaints.filter((c) => {
    const matchFilter = filter === 'all' || c.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q || c.title.toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q) ||
      getUserName(c.user_id).toLowerCase().includes(q)
    return matchFilter && matchSearch
  })

  function getUserName(userId) {
    const c = complaints.find(x => x.user_id === userId)
    if (c?.user_full_name) return c.user_full_name
    const u = users.find((u) => u.id === userId)
    return u ? u.full_name : "Noma'lum"
  }
  function getUserPhone(userId) {
    const c = complaints.find(x => x.user_id === userId)
    if (c?.user_phone) return c.user_phone
    const u = users.find((u) => u.id === userId)
    return u ? u.phone : ''
  }

  function openReply(complaint) {
    setSelected(complaint)
    setReply(complaint.admin_reply || '')
    setReplyError('')
    setSuccess(false)
  }

  function closeModal() {
    setSelected(null)
    setReply('')
    setReplyError('')
    setSuccess(false)
  }

  async function handleResolve(e, statusOverride) {
    e.preventDefault()
    if (!reply.trim()) { setReplyError("Javob matnini kiriting."); return }
    setSaving(true)
    try {
      await api.resolveComplaint(selected.id, reply, statusOverride || 'done')
      setSuccess(statusOverride === 'rejected' ? 'rejected' : 'done')
      await load()
      setTimeout(() => { setSelected(null); setSuccess(false) }, 1600)
    } catch (err) {
      setReplyError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const rejectedCount = complaints.filter(c => c.status === 'rejected').length
  const FILTERS = [
    { key: 'all',      label: t('admin.filter.all'),  count: totalCount },
    { key: 'new',      label: t('admin.filter.new'),  count: newCount },
    { key: 'done',     label: t('admin.filter.done'), count: doneCount },
    { key: 'rejected', label: 'Rad etildi',           count: rejectedCount },
  ]

  function handleCredsChange(e) { setCredsForm({ ...credsForm, [e.target.name]: e.target.value }); setCredsError('') }
  async function handleCredsSave(e) {
    e.preventDefault()
    if (!credsForm.login.trim() || !credsForm.password || !credsForm.confirm) {
      setCredsError(t('admin.creds.err.fill')); return
    }
    if (credsForm.password.length < 4) {
      setCredsError(t('admin.creds.err.short')); return
    }
    if (credsForm.password !== credsForm.confirm) {
      setCredsError(t('admin.creds.err.match')); return
    }
    setCredsSaving(true)
    try {
      await api.updateAdminCredentials({ login: credsForm.login.trim(), password: credsForm.password })
      setCredsSuccess(true)
      setTimeout(() => closeCreds(), 1500)
    } catch (err) {
      setCredsError(err.message)
    } finally {
      setCredsSaving(false)
    }
  }

  return (
    <div>
      {/* Page heading */}
      <div className="mb-6" style={{ borderBottom: '2px solid #D4A017' }}>
        <div className="pb-3">
          <p className="text-[11px] uppercase tracking-widest font-bold" style={{ color: dark ? '#7A9BBF' : '#7A9BBF' }}>
            {t('admin.panel.subtitle')}
          </p>
          <h1 className="text-2xl font-bold mt-0.5" style={{ color: dark ? '#e2eaf8' : '#0D1B2A' }}>
            {t('admin.panel.title')}
          </h1>
        </div>
        <div className="flex gap-0 -mb-[2px]">
          {[{ key: 'complaints', label: 'Murojaatlar' }, { key: 'settings', label: 'Sozlamalar' }].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={activeTab === key
                ? { borderBottom: '2px solid #D4A017', color: dark ? '#e2eaf8' : '#0D1B2A' }
                : { borderBottom: '2px solid transparent', color: '#7A9BBF' }
              }
              className="px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'complaints' && <>
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard value={totalCount} label={t('admin.stats.total')} accent="#1A5FA8" />
        <StatCard value={newCount} label={t('admin.stats.new')} accent="#F9A825" />
        <StatCard value={doneCount} label={t('admin.stats.done')} accent="#388E3C" />
        <StatCard value={complaints.filter(c=>c.status==='rejected').length} label="Rad etildi" accent="#E53935" />
      </div>

      {/* Toolbar */}
      <div
        style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', borderBottom: '2px solid #1A5FA8' }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3 mb-4"
      >
        {/* Filter tabs */}
        <div className="flex gap-0">
          {FILTERS.map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={filter === key
                ? { background: '#0D1B2A', color: '#D4A017', borderBottom: '2px solid #D4A017' }
                : { background: 'transparent', color: '#6B7A9A', borderBottom: '2px solid transparent' }
              }
              className="px-4 py-2 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2"
            >
              {label}
              <span
                style={filter === key ? { background: '#D4A017', color: '#0D1B2A' } : { background: '#EEF3FB', color: '#6B7A9A' }}
                className="ml-2 px-1.5 py-0.5 text-[10px] font-bold"
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: '#7A9BBF' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.search')}
            style={{ border: '1px solid #DDE3ED', color: '#0D1B2A', background: '#F8FAFD', fontSize: '12px' }}
            className="w-full pl-8 pr-3 py-2 outline-none focus:border-[#1A5FA8]"
          />
        </div>
      </div>

      {/* Table / List */}
      {filtered.length === 0 ? (
        <div
          style={{ background: '#FFFFFF', border: '1px solid #DDE3ED' }}
          className="text-center py-16"
        >
          <svg className="w-12 h-12 mx-auto mb-3" style={{ color: '#C5D0E6' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="font-bold text-sm" style={{ color: '#6B7A9A' }}>{t('admin.empty')}</p>
          <p className="text-xs mt-1" style={{ color: '#9BB0C8' }}>{t('admin.empty.hint')}</p>
        </div>
      ) : (
        <div style={{ border: '1px solid #DDE3ED', background: '#FFFFFF' }}>
          {/* Table header */}
          <div
            style={{ background: '#0D1B2A', borderBottom: '1px solid #1A3050' }}
            className="hidden sm:grid grid-cols-12 gap-0"
          >
            {[
              { label: '#', span: 'col-span-1' },
              { label: t('admin.col.citizen'), span: 'col-span-3' },
              { label: t('admin.col.title'), span: 'col-span-4' },
              { label: t('admin.col.category'), span: 'col-span-2' },
              { label: t('admin.col.status'), span: 'col-span-1' },
              { label: '', span: 'col-span-1' },
            ].map(({ label, span }) => (
              <div key={label} className={`${span} px-3 py-2.5`}>
                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#7A9BBF' }}>{label}</span>
              </div>
            ))}
          </div>

          {/* Rows */}
          {filtered.map((c, idx) => (
            <div
              key={c.id}
              style={{
                borderBottom: idx < filtered.length - 1 ? '1px solid #EEF3FB' : 'none',
                background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFD',
              }}
              className="sm:grid sm:grid-cols-12 flex flex-col gap-1 sm:gap-0 px-3 py-3 hover:bg-[#EEF3FB] transition-colors group"
            >
              {/* # */}
              <div className="sm:col-span-1 flex items-center">
                <span className="text-xs font-mono" style={{ color: '#9BB0C8' }}>{String(idx + 1).padStart(3, '0')}</span>
              </div>

              {/* User */}
              <div className="sm:col-span-3 flex items-center gap-2">
                <div
                  style={{ background: '#1A3050', color: '#D4A017' }}
                  className="w-7 h-7 flex items-center justify-center text-xs font-bold shrink-0"
                >
                  {getUserName(c.user_id).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: '#0D1B2A' }}>{getUserName(c.user_id)}</p>
                  <p className="text-[10px]" style={{ color: '#9BB0C8' }}>{getUserPhone(c.user_id)}</p>
                </div>
              </div>

              {/* Title */}
              <div className="sm:col-span-4 flex items-center">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate" style={{ color: '#1A3050' }}>{c.title}</p>
                  {c.description && (
                    <p className="text-[10px] truncate" style={{ color: '#9BB0C8' }}>{c.description}</p>
                  )}
                  <p className="text-[9px] mt-0.5" style={{ color: '#B0BDD0' }}>
                    {new Date(c.created_at).toLocaleDateString('uz-UZ')}
                  </p>
                </div>
              </div>

              {/* Category */}
              <div className="sm:col-span-2 flex items-center">
                <span className="text-[10px] font-medium" style={{ color: '#4A6A8A' }}>{c.category}</span>
              </div>

              {/* Status */}
              <div className="sm:col-span-1 flex items-center">
                <StatusBadge status={c.status} />
              </div>

              {/* Action */}
              <div className="sm:col-span-1 flex items-center justify-end">
                {c.status === 'new' ? (
                  <button
                    onClick={() => openReply(c)}
                    style={{ background: '#0D1B2A', color: '#D4A017', border: '1px solid #1A3050' }}
                    className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide hover:bg-[#1A3050] transition-colors whitespace-nowrap"
                  >
                    Javob
                  </button>
                ) : (
                  <button
                    onClick={() => openReply(c)}
                    style={{ background: 'transparent', color: '#7A9BBF', border: '1px solid #DDE3ED' }}
                    className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide hover:border-[#1A5FA8] transition-colors whitespace-nowrap"
                  >
                    Ko'rish
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      </>
      }

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="max-w-md space-y-6">
          {/* Dark Mode */}
          <div style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', borderLeft: '4px solid #1A5FA8' }} className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#6B7A9A' }}>Ko'rinish</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold" style={{ color: '#0D1B2A' }}>Tungi rejim</p>
                <p className="text-xs mt-0.5" style={{ color: '#9BB0C8' }}>Qorong'i fonni yoqish/o'chirish</p>
              </div>
              <button
                onClick={toggleDark}
                style={{ background: dark ? '#1B3878' : '#CBD5E1', width: 48, height: 26, borderRadius: 13, position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}
              >
                <span style={{ position: 'absolute', top: 3, left: dark ? 25 : 3, width: 20, height: 20, borderRadius: '50%', background: dark ? '#D4A017' : '#FFFFFF', transition: 'left 0.2s', display: 'block' }} />
              </button>
            </div>
          </div>

          {/* Login/Password Change */}
          <div style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', borderLeft: '4px solid #D4A017' }} className="p-5">
            <p className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#6B7A9A' }}>Login va parol</p>
            {credsSuccess ? (
              <div className="text-center py-4">
                <div style={{ background: '#E8F5E9', border: '2px solid #388E3C' }} className="w-12 h-12 flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" style={{ color: '#388E3C' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm font-bold" style={{ color: '#1B5E20' }}>{t('admin.creds.success')}</p>
              </div>
            ) : (
              <form onSubmit={handleCredsSave} className="space-y-4">
                {credsError && (
                  <div style={{ background: '#FFF3F3', border: '1px solid #F5C6C6' }} className="px-3 py-2">
                    <p className="text-xs" style={{ color: '#C62828' }}>{credsError}</p>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>{t('admin.creds.newLogin')}</label>
                  <input type="text" name="login" value={credsForm.login} onChange={handleCredsChange} className="input-field" autoComplete="username" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>{t('admin.creds.newPass')}</label>
                  <input type="password" name="password" value={credsForm.password} onChange={handleCredsChange} className="input-field" autoComplete="new-password" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>{t('admin.creds.confirmPass')}</label>
                  <input type="password" name="confirm" value={credsForm.confirm} onChange={handleCredsChange} className="input-field" autoComplete="new-password" />
                </div>
                <button
                  type="submit"
                  disabled={credsSaving}
                  style={{ background: credsSaving ? '#4A6A8A' : '#0D1B2A', color: '#D4A017', border: '1px solid #D4A017' }}
                  className="w-full py-2.5 text-xs font-bold uppercase tracking-widest transition-colors"
                >
                  {credsSaving ? '...' : t('admin.creds.save')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', maxWidth: '520px', width: '100%' }} className="shadow-2xl">
            {/* Modal header */}
            <div style={{ background: '#0D1B2A', borderBottom: '3px solid #D4A017' }} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: '#7A9BBF' }}>Murojaat #{selected.id?.slice(-6)}</p>
                <h3 className="text-sm font-bold" style={{ color: '#FFFFFF' }}>Javob va holat o'zgartirish</h3>
              </div>
              <button onClick={closeModal} style={{ color: '#7A9BBF' }} className="hover:text-white p-1 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Complaint info */}
              <div style={{ background: '#F4F6FA', border: '1px solid #DDE3ED' }} className="p-4 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <div
                    style={{ background: '#1A3050', color: '#D4A017' }}
                    className="w-8 h-8 flex items-center justify-center text-sm font-bold shrink-0"
                  >
                    {getUserName(selected.user_id).charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold" style={{ color: '#0D1B2A' }}>{getUserName(selected.user_id)}</p>
                    <p className="text-[10px]" style={{ color: '#9BB0C8' }}>{getUserPhone(selected.user_id)}</p>
                  </div>
                  <div className="ml-auto"><StatusBadge status={selected.status} /></div>
                </div>
                <div style={{ borderTop: '1px solid #DDE3ED' }} className="pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#7A9BBF' }}>Sarlavha</p>
                  <p className="text-sm font-semibold" style={{ color: '#0D1B2A' }}>{selected.title}</p>
                </div>
                {selected.description && (
                  <div style={{ borderTop: '1px solid #DDE3ED' }} className="pt-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#7A9BBF' }}>Tavsif</p>
                    <p className="text-sm" style={{ color: '#1A3050' }}>{selected.description}</p>
                  </div>
                )}
                <div style={{ borderTop: '1px solid #DDE3ED' }} className="pt-2 flex gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#7A9BBF' }}>Kategoriya</p>
                    <p className="text-xs font-medium" style={{ color: '#0D1B2A' }}>{selected.category}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#7A9BBF' }}>Sana</p>
                    <p className="text-xs" style={{ color: '#0D1B2A' }}>{new Date(selected.created_at).toLocaleDateString('uz-UZ')}</p>
                  </div>
                </div>
              </div>

              {/* Reply form */}
              {!success ? (
                <form onSubmit={handleResolve} className="space-y-3">
                  {replyError && (
                    <div style={{ background: '#FFF3F3', border: '1px solid #F5C6C6' }} className="px-3 py-2 flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0" style={{ color: '#C62828' }} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <p className="text-xs" style={{ color: '#C62828' }}>{replyError}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>
                      Rasmiy javob <span style={{ color: '#C62828' }}>*</span>
                    </label>
                    <textarea
                      value={reply}
                      onChange={(e) => { setReply(e.target.value); setReplyError('') }}
                      placeholder="Murojaat bo'yicha rasmiy javobingizni yozing..."
                      style={{ border: '1px solid #DDE3ED', color: '#0D1B2A', background: '#F8FAFD', fontSize: '13px' }}
                      className="w-full px-3 py-2.5 min-h-[100px] resize-none outline-none focus:border-[#1A5FA8]"
                      maxLength={1000}
                      autoFocus
                    />
                    <p className="text-right text-[10px] mt-1" style={{ color: '#9BB0C8' }}>{reply.length}/1000</p>
                  </div>
                  {selected.status === 'new' && (
                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        onClick={closeModal}
                        style={{ background: '#F4F6FA', color: '#4A6A8A', border: '1px solid #DDE3ED' }}
                        className="py-2.5 px-4 text-xs font-bold uppercase tracking-widest hover:bg-[#EEF3FB] transition-colors"
                      >
                        Bekor
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={e => handleResolve(e, 'rejected')}
                        style={{ background: saving ? '#9E9E9E' : '#C62828', color: '#FFFFFF', flex: 1 }}
                        className="py-2.5 text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Qabul qilinmadi
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        style={{ background: saving ? '#4A6A8A' : '#0D6B3A', color: '#FFFFFF', flex: 1 }}
                        className="py-2.5 text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                        Bajarildi
                      </button>
                    </div>
                  )}
                  {selected.status !== 'new' && (
                    <button
                      type="button"
                      onClick={closeModal}
                      style={{ background: '#F4F6FA', color: '#4A6A8A', border: '1px solid #DDE3ED' }}
                      className="w-full py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-[#EEF3FB] transition-colors"
                    >
                      Yopish
                    </button>
                  )}
                </form>
              ) : (
                <div className="text-center py-6">
                  {success === 'rejected' ? (
                    <>
                      <div style={{ background: '#FEECEC', border: '2px solid #E53935' }} className="w-14 h-14 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-7 h-7" style={{ color: '#E53935' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest" style={{ color: '#B71C1C' }}>Qabul qilinmadi</p>
                      <p className="text-xs mt-1" style={{ color: '#E53935' }}>Murojaat rad etildi</p>
                    </>
                  ) : (
                    <>
                      <div style={{ background: '#E8F5E9', border: '2px solid #388E3C' }} className="w-14 h-14 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-7 h-7" style={{ color: '#388E3C' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest" style={{ color: '#1B5E20' }}>Muvaffaqiyatli saqlandi</p>
                      <p className="text-xs mt-1" style={{ color: '#388E3C' }}>Murojaat bajarildi deb belgilandi</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Credentials Edit Modal - moved to Settings tab */}
      {false && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', maxWidth: '400px', width: '100%' }} className="shadow-2xl">
            <div style={{ background: '#0D1B2A', borderBottom: '3px solid #D4A017' }} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: '#7A9BBF' }}>Admin</p>
                <h3 className="text-sm font-bold" style={{ color: '#FFFFFF' }}>{t('admin.creds.title')}</h3>
              </div>
              <button onClick={closeCreds} style={{ color: '#7A9BBF' }} className="hover:text-white p-1 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-5">
              {credsSuccess ? (
                <div className="text-center py-6">
                  <div style={{ background: '#E8F5E9', border: '2px solid #388E3C' }} className="w-14 h-14 flex items-center justify-center mx-auto mb-3">
                    <svg className="w-7 h-7" style={{ color: '#388E3C' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest" style={{ color: '#1B5E20' }}>{t('admin.creds.success')}</p>
                </div>
              ) : (
                <form onSubmit={handleCredsSave} className="space-y-4">
                  {credsError && (
                    <div style={{ background: '#FFF3F3', border: '1px solid #F5C6C6' }} className="px-3 py-2">
                      <p className="text-xs" style={{ color: '#C62828' }}>{credsError}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>
                      {t('admin.creds.newLogin')}
                    </label>
                    <input
                      type="text"
                      name="login"
                      value={credsForm.login}
                      onChange={handleCredsChange}
                      className="input-field"
                      autoComplete="username"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>
                      {t('admin.creds.newPass')}
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={credsForm.password}
                      onChange={handleCredsChange}
                      className="input-field"
                      autoComplete="new-password"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: '#6B7A9A' }}>
                      {t('admin.creds.confirmPass')}
                    </label>
                    <input
                      type="password"
                      name="confirm"
                      value={credsForm.confirm}
                      onChange={handleCredsChange}
                      className="input-field"
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={closeCreds}
                      style={{ background: '#F4F6FA', color: '#4A6A8A', border: '1px solid #DDE3ED' }}
                      className="flex-1 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-[#EEF3FB] transition-colors"
                    >
                      {t('admin.creds.cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={credsSaving}
                      style={{ background: credsSaving ? '#4A6A8A' : '#0D1B2A', color: '#D4A017', border: '1px solid #D4A017' }}
                      className="flex-1 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors"
                    >
                      {credsSaving ? '...' : t('admin.creds.save')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
