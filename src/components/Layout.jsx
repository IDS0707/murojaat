import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import GovEmblem from './GovEmblem'
import LanguageSwitcher from './LanguageSwitcher'

function HomeIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )
}
function PlusIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  )
}
function ListIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  )
}
function UserIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const userNav = [
    { to: '/user/dashboard', label: t('nav.home'), icon: HomeIcon },
    { to: '/user/complaints/new', label: t('nav.newComplaint'), icon: PlusIcon },
    { to: '/user/my-complaints', label: t('nav.myComplaints'), icon: ListIcon },
    { to: '/user/profile', label: t('nav.profile'), icon: UserIcon },
  ]

  function handleLogout() {
    logout()
    navigate('/user/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-app-pattern">
      {/* Top header */}
      <header style={{
        background: 'linear-gradient(135deg, #0c1e4a 0%, #1B3878 60%, #1a4fa8 100%)',
        boxShadow: '0 4px 24px rgba(12,30,74,0.4)',
      }} className="text-white shrink-0">
        {/* Uzbekistan flag stripe */}
        <div className="uz-flag-stripe" />
        <div className="max-w-2xl mx-auto px-4 py-0 flex items-stretch justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3 py-3">
            <div style={{ filter: 'drop-shadow(0 2px 8px rgba(212,160,23,0.5))' }}>
              <GovEmblem size={36} />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight tracking-wide">{t('app.title')}</p>
              <p style={{ color: '#93c5fd', fontSize: '10px' }} className="tracking-widest uppercase">{t('app.subtitle')}</p>
            </div>
          </div>

          {/* Right: lang + user + logout */}
          <div className="flex items-center">
            <div className="px-3 py-3" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
              <LanguageSwitcher dark />
            </div>
            <div className="px-3 py-3 hidden sm:block" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
              <p style={{ color: '#93c5fd', fontSize: '10px' }} className="uppercase tracking-wide">{t('user.label')}</p>
              <p className="text-sm font-semibold truncate max-w-[120px]">{user?.full_name}</p>
            </div>
            <button
              onClick={handleLogout}
              title={t('nav.logout')}
              style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', transition: 'background 0.15s' }}
              className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-white/10 transition-colors h-full"
            >
              <svg className="w-4 h-4" style={{ color: '#93c5fd' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wide" style={{ color: '#93c5fd' }}>{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 pb-28">
        {children}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50" style={{
        background: 'linear-gradient(180deg, #0c1e4a 0%, #1B3878 100%)',
        boxShadow: '0 -4px 20px rgba(12,30,74,0.45)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
        <div className="uz-flag-stripe" />
        <div className="max-w-2xl mx-auto flex">
          {userNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-3 gap-1 text-[10px] font-bold uppercase tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'text-amber-300'
                    : 'text-blue-300 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div style={{
                    padding: '6px',
                    borderRadius: '10px',
                    background: isActive ? 'rgba(251,191,36,0.15)' : 'transparent',
                    transition: 'background 0.2s',
                  }}>
                    <Icon />
                  </div>
                  <span>{label}</span>
                  {isActive && (
                    <div style={{
                      width: '20px', height: '3px',
                      background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                      borderRadius: '2px',
                      marginTop: '-2px',
                    }} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
