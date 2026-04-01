import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import GovEmblem from '../components/GovEmblem'
import LanguageSwitcher from '../components/LanguageSwitcher'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const { t } = useLanguage()
  const [form, setForm] = useState({ full_name: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.full_name.trim() || !form.phone.trim() || !form.password || !form.confirm) {
      setError(t('register.err.fill')); return
    }
    if (form.password.length < 4) { setError(t('register.err.short')); return }
    if (form.password !== form.confirm) { setError(t('register.err.match')); return }
    setLoading(true)
    api.register({ full_name: form.full_name, phone: form.phone.trim(), password: form.password })
      .then(({ user, token }) => {
        setUser(user, token)
        navigate('/user/dashboard', { replace: true })
      })
      .catch((err) => setError(err.message))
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

      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="text-center mb-5">
            <div style={{
              width: '52px', height: '52px', borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
              border: '1px solid rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 10px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            }}>
              <svg style={{ width: '22px', height: '22px', color: '#fbbf24' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h1 style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 800 }}>
              {t('register.heading')}
            </h1>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.97)',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '20px' }}>
              {error && (
                <div style={{
                  marginBottom: '14px', padding: '11px 14px',
                  background: '#fef2f2', border: '1px solid #fecaca',
                  borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <svg style={{ width: '15px', height: '15px', color: '#ef4444', flexShrink: 0 }} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p style={{ fontSize: '0.82rem', color: '#dc2626' }}>{error}</p>
                </div>
              )}
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
                <div>
                  <label className="label">{t('register.fullname')}</label>
                  <input type="text" name="full_name" value={form.full_name} onChange={handleChange}
                    placeholder={t('register.fullnamePlaceholder')} className="input-field" autoFocus />
                </div>
                <div>
                  <label className="label">{t('register.phone')}</label>
                  <input type="text" name="phone" value={form.phone} onChange={handleChange}
                    placeholder="+998 90 123 45 67" className="input-field" autoComplete="tel" />
                </div>
                <div>
                  <label className="label">{t('register.password')}</label>
                  <input type="text" name="password" value={form.password} onChange={handleChange}
                    placeholder={t('login.passwordPlaceholder')} className="input-field" autoComplete="new-password" />
                </div>
                <div>
                  <label className="label">{t('register.confirm')}</label>
                  <input type="text" name="confirm" value={form.confirm} onChange={handleChange}
                    placeholder={t('login.passwordPlaceholder')} className="input-field" autoComplete="new-password" />
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '4px' }}>
                  {loading ? t('register.loading') : t('register.btn')}
                </button>
              </form>
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e8edf8', textAlign: 'center' }}>
                <p style={{ fontSize: '0.82rem', color: '#6b7a9a' }}>
                  {t('register.hasAccount')}{' '}
                  <Link to="/user/login" style={{ color: '#1a4fa8', fontWeight: 700, textDecoration: 'none' }}>
                    {t('register.toLogin')}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer style={{ padding: '14px', textAlign: 'center', color: 'rgba(147,197,253,0.7)', fontSize: '11px' }}>
        {t('app.footer')}
      </footer>
    </div>
  )
}
