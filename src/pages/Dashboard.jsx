import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import { api } from '../utils/api'

export default function Dashboard() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [complaints, setComplaints] = useState([])

  useEffect(() => {
    api.getMyComplaints().then(({ complaints }) => setComplaints(complaints)).catch(() => {})
  }, [])

  const total = complaints.length
  const done = complaints.filter((c) => c.status === 'done').length
  const pending = total - done

  return (
    <div>
      {/* Page header */}
      <div style={{
        marginBottom: '20px',
        padding: '16px 18px',
        background: 'linear-gradient(135deg, #0d2f6e 0%, #1a4fa8 100%)',
        borderRadius: '16px',
        boxShadow: '0 6px 20px rgba(13,47,110,0.25)',
        color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div>
          <p style={{ fontSize: '10px', color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{t('dashboard.subtitle')}</p>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '2px' }}>
            {t('dashboard.greeting')} {user.full_name.split(' ')[0]}!
          </h2>
        </div>
        <div style={{
          width: '44px', height: '44px', borderRadius: '12px',
          background: 'rgba(255,255,255,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.3rem', fontWeight: 800, color: '#fbbf24',
        }}>
          {user.full_name.charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          {
            label: t('dashboard.stat.total'), value: total,
            gradient: 'linear-gradient(135deg, #e8f0fb, #dce7f8)',
            valuecol: '#0d2f6e', border: '#c5d4f0',
            icon: '📋',
          },
          {
            label: t('dashboard.stat.pending'), value: pending,
            gradient: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
            valuecol: '#b45309', border: '#fcd34d',
            icon: '⏳',
          },
          {
            label: t('dashboard.stat.done'), value: done,
            gradient: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
            valuecol: '#15803d', border: '#86efac',
            icon: '✅',
          },
        ].map(({ label, value, gradient, valuecol, border, icon }) => (
          <div key={label} style={{
            background: gradient,
            border: `1.5px solid ${border}`,
            borderRadius: '14px',
            padding: '12px 8px',
            textAlign: 'center',
            boxShadow: '0 2px 10px rgba(10,33,88,0.08)',
            transition: 'transform 0.15s ease',
          }}>
            <div style={{ fontSize: '1.1rem', marginBottom: '2px' }}>{icon}</div>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color: valuecol, lineHeight: 1 }}>{value}</p>
            <p style={{ fontSize: '9px', color: '#6b7a9a', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: '1.2' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Quick action */}
      <div className="panel mb-5">
        <div className="panel-header">
          <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('dashboard.quickTitle')}
        </div>
        <div className="panel-body">
          <Link
            to="/user/complaints/new"
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px',
              background: 'linear-gradient(135deg, #f0f5ff, #e8f0fd)',
              border: '1.5px solid #c5d4f0',
              borderRadius: '12px',
              textDecoration: 'none',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: '0 2px 8px rgba(13,47,110,0.08)',
            }}
          >
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px', flexShrink: 0,
              background: 'linear-gradient(135deg, #0d2f6e 0%, #1a4fa8 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(13,47,110,0.3)',
            }}>
              <svg style={{ width: '18px', height: '18px', color: '#fff' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0d2f6e' }}>{t('dashboard.senNew')}</p>
              <p style={{ fontSize: '0.75rem', color: '#6b7a9a', marginTop: '2px' }}>{t('dashboard.senNewDesc')}</p>
            </div>
            <svg style={{ width: '18px', height: '18px', color: '#0d2f6e', marginLeft: 'auto', flexShrink: 0 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Recent complaints */}
      <div className="panel">
        <div className="panel-header flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            {t('dashboard.recentTitle')}
          </span>
          {complaints.length > 0 && (
            <Link to="/user/my-complaints" className="text-xs text-amber-300 hover:underline font-semibold tracking-wide uppercase">
              {t('dashboard.viewAll')}
            </Link>
          )}
        </div>
        <div className="panel-body p-0">
          {complaints.length === 0 ? (
            <div className="text-center py-10 px-4">
              <div style={{
                width: '52px', height: '52px', borderRadius: '14px',
                background: 'linear-gradient(135deg, #e8f0fb, #dce7f8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px',
              }}>
                <svg style={{ width: '24px', height: '24px', color: '#6b7a9a' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="font-bold text-[#3A4D6B] text-sm">{t('dashboard.noComplaints')}</p>
              <p className="text-xs text-[#6B7A9A] mt-1">{t('dashboard.noComplaintsHint')}</p>
              <Link to="/user/complaints/new" className="btn-primary" style={{ display: 'inline-block', marginTop: '16px', width: 'auto', padding: '10px 24px', textDecoration: 'none' }}>
                {t('dashboard.btnSend')}
              </Link>
            </div>
          ) : (
            <table className="gov-table">
              <thead>
                <tr>
                  <th>№</th>
                  <th>{t('dashboard.col.title')}</th>
                  <th>{t('dashboard.col.category')}</th>
                  <th>{t('dashboard.col.status')}</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(-5).reverse().map((c, i) => (
                  <tr key={c.id}>
                    <td className="text-[#6B7A9A] font-mono text-xs w-8">{i + 1}</td>
                    <td>
                      <p className="font-semibold text-[#1A2744] text-sm">{c.title}</p>
                      {c.admin_reply && (
                        <p className="text-xs text-[#0A2158] mt-0.5">↳ {c.admin_reply}</p>
                      )}
                    </td>
                    <td className="text-xs text-[#6B7A9A] whitespace-nowrap">{c.category}</td>
                    <td>
                      {c.status === 'done'
                        ? <span className="status-done">Bajarildi</span>
                        : <span className="status-new">Yangi</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
