import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import GovEmblem from '../components/GovEmblem'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ phone: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.phone.trim() || !form.password) {
      setError(t('login.err.fill'))
      return
    }
    setLoading(true)
    api.login({ phone: form.phone.trim(), password: form.password })
      .then(({ user, token }) => {
        setUser(user, token)
        navigate('/user/dashboard', { replace: true })
      })
      .catch(() => setError(t('login.err.invalid')))
      .finally(() => setLoading(false))
  }

  return (
    <div className="min-h-screen flex flex-col" style={{
      background: 'linear-gradient(160deg, #0c1e4a 0%, #1B3878 40%, #1a4fa8 70%, #1B5CB5 100%)',
    }}>
      {/* Header */}
      <div className="shrink-0">
        <div className="uz-flag-stripe" />
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ filter: 'drop-shadow(0 2px 8px rgba(212,160,23,0.5))' }}>
              <GovEmblem size={40} />
            </div>
            <div>
              <p className="font-bold text-base text-white leading-tight">{t('app.country')}</p>
              <p style={{ color: '#93c5fd', fontSize: '10px' }} className="tracking-widest uppercase">{t('app.platform')}</p>
            </div>
          </div>
          <LanguageSwitcher dark />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Title above card */}
          <div className="text-center mb-6">
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
              border: '1px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            }}>
              <svg style={{ width: '24px', height: '24px', color: '#fbbf24' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <h1 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.01em' }}>
              {t('login.heading')}
            </h1>
          </div>

          {/* Card */}
          <div style={{
            background: 'rgba(255,255,255,0.97)',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.05)',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '24px' }}>
              {error && (
                <div style={{
                  marginBottom: '16px',
                  padding: '12px 14px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '12px',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <svg style={{ width: '16px', height: '16px', color: '#ef4444', flexShrink: 0 }} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p style={{ fontSize: '0.85rem', color: '#dc2626' }}>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label">{t('login.phone')}</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder={t('login.phonePlaceholder')}
                    className="input-field"
                    autoComplete="tel"
                  />
                </div>
                <div>
                  <label className="label">{t('login.password')}</label>
                  <input
                    type="text"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={t('login.passwordPlaceholder')}
                    className="input-field"
                    autoComplete="current-password"
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '4px' }}>
                  {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                        <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      {t('login.loading')}
                    </span>
                  ) : t('login.btn')}
                </button>
              </form>

              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e8edf8', textAlign: 'center' }}>
                <p style={{ fontSize: '0.82rem', color: '#6b7a9a' }}>
                  {t('login.noAccount')}{' '}
                  <Link to="/user/register" style={{ color: '#1a4fa8', fontWeight: 700, textDecoration: 'none' }}>
                    {t('login.toRegister')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ padding: '16px', textAlign: 'center', color: 'rgba(147,197,253,0.7)', fontSize: '11px' }}>
        {t('app.footer')}
      </footer>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
