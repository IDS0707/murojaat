import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import GovEmblem from '../components/GovEmblem'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ login: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.login.trim() || !form.password) {
      setError(t('admin.login.err.fill'))
      return
    }
    setLoading(true)
    api.adminLogin({ login: form.login.trim(), password: form.password })
      .then(({ user, token }) => {
        setUser(user, token)
        navigate('/admin/panel', { replace: true })
      })
      .catch(() => setError(t('admin.login.err.invalid')))
      .finally(() => setLoading(false))
  }

  return (
    <div className="min-h-screen flex flex-col" style={{
      background: 'linear-gradient(160deg, #0c1e4a 0%, #1B3878 50%, #1a4fa8 100%)',
    }}>
      {/* Header */}
      <div className="shrink-0">
        <div className="uz-flag-stripe" />
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ filter: 'drop-shadow(0 2px 8px rgba(245,158,11,0.5))' }}>
              <GovEmblem size={40} />
            </div>
            <div>
              <p style={{ color: '#fbbf24', fontSize: '0.9rem', fontWeight: 800, letterSpacing: '0.05em' }}>{t('admin.header.title')}</p>
              <p style={{ color: '#a78bfa', fontSize: '10px' }} className="tracking-widest uppercase">{t('app.platform')}</p>
            </div>
          </div>
          <LanguageSwitcher dark />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Icon + title */}
          <div className="text-center mb-6">
            <div style={{
              width: '60px', height: '60px', borderRadius: '18px',
              background: 'linear-gradient(135deg, rgba(167,139,250,0.2), rgba(124,58,237,0.15))',
              border: '1px solid rgba(167,139,250,0.3)',
              backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 8px 28px rgba(76,29,149,0.4)',
            }}>
              <svg style={{ width: '26px', height: '26px', color: '#fbbf24' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800 }}>
              {t('admin.login.heading')}
            </h1>
            <p style={{ color: '#a78bfa', fontSize: '0.78rem', marginTop: '4px' }}>
              {t('app.platform')}
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: 'rgba(255,255,255,0.97)',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(167,139,250,0.15)',
            overflow: 'hidden',
          }}>
            {/* Purple accent top */}
            <div style={{ height: '4px', background: 'linear-gradient(90deg, #7c3aed, #a78bfa, #7c3aed)' }} />
            <div style={{ padding: '24px' }}>
              {error && (
                <div style={{
                  marginBottom: '16px', padding: '11px 14px',
                  background: '#fef2f2', border: '1px solid #fecaca',
                  borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <svg style={{ width: '15px', height: '15px', color: '#ef4444', flexShrink: 0 }} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p style={{ fontSize: '0.82rem', color: '#dc2626' }}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label">{t('admin.login.label')}</label>
                  <input
                    type="text"
                    name="login"
                    value={form.login}
                    onChange={handleChange}
                    placeholder={t('admin.login.placeholder')}
                    className="input-field"
                    autoComplete="username"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label">{t('admin.login.password')}</label>
                  <input
                    type="text"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="input-field"
                    autoComplete="current-password"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
                    background: loading ? '#6d28d9' : 'linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)',
                    color: '#fff', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.06em',
                    textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 14px rgba(109,40,217,0.4)',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  }}
                >
                  {loading ? t('admin.login.loading') : t('admin.login.btn')}
                </button>
              </form>

              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e8edf8', textAlign: 'center' }}>
                <p style={{ fontSize: '0.82rem', color: '#6b7a9a' }}>
                  {t('admin.login.toUser')}{' '}
                  <Link to="/user/login" style={{ color: '#1a4fa8', fontWeight: 700, textDecoration: 'none' }}>
                    {t('admin.login.userLink')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ padding: '16px', textAlign: 'center', color: 'rgba(167,139,250,0.6)', fontSize: '11px' }}>
        {t('app.footer')}
      </footer>
    </div>
  )
}
