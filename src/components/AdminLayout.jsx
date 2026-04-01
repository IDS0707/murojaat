import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import GovEmblem from './GovEmblem'
import LanguageSwitcher from './LanguageSwitcher'

export default function AdminLayout({ children }) {
  const { logout } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-app-pattern">
      {/* Top bar */}
      <header style={{
        background: 'linear-gradient(135deg, #0c1e4a 0%, #1B3878 60%, #1a4fa8 100%)',
        boxShadow: '0 4px 24px rgba(12,30,74,0.5)',
      }} className="text-white shrink-0">
        <div className="uz-flag-stripe" />
        <div className="max-w-6xl mx-auto px-4 flex items-stretch justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3 py-3">
            <div style={{ filter: 'drop-shadow(0 2px 8px rgba(212,160,23,0.5))' }}>
              <GovEmblem size={38} />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight tracking-widest uppercase" style={{ color: '#D4A017' }}>
                {t('admin.header.title')}
              </p>
              <p className="text-[10px] tracking-widest uppercase" style={{ color: '#93c5fd' }}>
                {t('admin.header.subtitle')}
              </p>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center" style={{ borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="px-3 py-3">
              <LanguageSwitcher dark />
            </div>
            <div className="px-4 py-3 hidden sm:block" style={{ borderLeft: '1px solid rgba(255,255,255,0.08)', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="text-[10px] uppercase tracking-widest" style={{ color: '#93c5fd' }}>{t('admin.role')}</p>
              <p className="text-sm font-bold text-white">{t('admin.name')}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-3 h-full text-sm font-medium uppercase tracking-wide transition-all"
              style={{ color: '#93c5fd' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(27,56,120,0.5)'; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#93c5fd' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline text-xs">{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer
        style={{ background: 'linear-gradient(135deg, #0f0a2e, #1e0a4a)', borderTop: '1px solid rgba(167,139,250,0.15)', color: '#6b46c1' }}
        className="text-center text-[10px] uppercase tracking-widest py-3"
      >
        {t('admin.footer')}
      </footer>
    </div>
  )
}
