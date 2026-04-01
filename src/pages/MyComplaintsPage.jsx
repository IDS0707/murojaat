import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import { api } from '../utils/api'

export default function MyComplaintsPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [complaints, setComplaints] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    api.getMyComplaints().then(({ complaints }) => setComplaints(complaints)).catch(() => {})
  }, [])

  const filtered = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter)

  return (
    <div>
      <div className="mb-5 pb-3 border-b border-[#D0D9E8]">
        <p className="text-xs text-[#6B7A9A] uppercase tracking-widest font-semibold">{t('mycomplaints.subtitle')}</p>
        <h2 className="text-lg font-bold text-[#0A2158] mt-0.5">{t('mycomplaints.heading')}</h2>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-0 mb-4 border border-[#D0D9E8] overflow-hidden">
        {[
          { key: 'all', label: `${t('mycomplaints.filter.all')} (${complaints.length})` },
          { key: 'new', label: `${t('mycomplaints.filter.new')} (${complaints.filter((c) => c.status === 'new').length})` },
          { key: 'done', label: `${t('mycomplaints.filter.done')} (${complaints.filter((c) => c.status === 'done').length})` },
        ].map(({ key, label }, idx, arr) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
              filter === key
                ? 'bg-[#0A2158] text-white'
                : 'bg-white text-[#6B7A9A] hover:bg-[#EEF3FB] hover:text-[#0A2158]'
            } ${idx < arr.length - 1 ? 'border-r border-[#D0D9E8]' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table or empty state */}
      {filtered.length === 0 ? (
        <div className="panel text-center py-12">
          <div className="w-12 h-12 bg-[#E8EFF8] border border-[#C5D0E6] flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-[#6B7A9A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="font-bold text-[#3A4D6B] text-sm">
            {filter === 'all' ? t('mycomplaints.empty.all') : filter === 'new' ? t('mycomplaints.empty.new') : t('mycomplaints.empty.done')}
          </p>
          {filter === 'all' && (
            <Link
              to="/user/complaints/new"
              className="inline-block mt-4 bg-[#0A2158] text-white text-xs font-bold px-5 py-2 hover:bg-[#061540] transition-colors uppercase tracking-wide"
            >
              Murojaat yuborish
            </Link>
          )}
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="gov-table">
            <thead>
              <tr>
                <th className="w-8">№</th>
                <th>{t('mycomplaints.col.title')}</th>
                <th>{t('mycomplaints.col.category')}</th>
                <th>{t('mycomplaints.col.date')}</th>
                <th>{t('mycomplaints.col.status')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c.id} className="table-row">
                  <td className="text-[#9BB0C8] font-mono text-xs">{i + 1}</td>
                  <td>
                    <p className="font-semibold text-[#1A2744]">{c.title}</p>
                    {c.description && (
                      <p className="text-xs text-[#6B7A9A] mt-0.5 line-clamp-1">{c.description}</p>
                    )}
                    {c.admin_reply && (
                      <p className="text-xs text-[#0A2158] font-medium mt-1 border-l-2 border-[#0A2158] pl-2">
                        {t('mycomplaints.reply')} {c.admin_reply}
                      </p>
                    )}
                  </td>
                  <td className="text-xs text-[#6B7A9A] whitespace-nowrap">{c.category}</td>
                  <td className="text-xs text-[#9BB0C8] whitespace-nowrap font-mono">
                    {new Date(c.created_at).toLocaleDateString('uz-UZ')}
                  </td>
                  <td>
                    {c.status === 'done'
                      ? <span className="status-done">{t('status.done')}</span>
                      : <span className="status-new">{t('status.new')}</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
