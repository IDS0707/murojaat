import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../utils/api'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'

const CATEGORIES = [
  'Kommunal xizmatlar',
  "Yo'l va transport",
  "Ta'lim",
  'Tibbiyot',
  'Ekologiya',
  'Boshqa',
]

const REGIONS = {
  "Andijon viloyati": [
    "Andijon shahri", "Asaka tumani", "Baliqchi tumani", "Bo'ston tumani",
    "Buloqboshi tumani", "Jalaquduq tumani", "Izboskan tumani", "Xo'jaobod tumani",
    "Marhamat tumani", "Oltinko'l tumani", "Paxtaobod tumani", "Qo'rg'ontepa tumani",
    "Shahrixon tumani", "Ulug'nor tumani",
  ],
}

export default function NewComplaintPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [form, setForm] = useState({ category: '', viloyat: '', tuman: '', kocha: '', title: '', description: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    if (name === 'viloyat') {
      setForm(prev => ({ ...prev, viloyat: value, tuman: '' }))
    } else {
      setForm(prev => ({ ...prev, [name]: value }))
    }
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.category) { setError(t('complaint.err.cat')); return }
    if (!form.viloyat) { setError(t('complaint.err.viloyat')); return }
    if (!form.tuman) { setError(t('complaint.err.tuman')); return }
    if (!form.title.trim()) { setError(t('complaint.err.title')); return }
    if (form.title.trim().length < 5) { setError(t('complaint.err.titleShort')); return }

    setLoading(true)
    api.createComplaint({
      category: form.category,
      viloyat: form.viloyat,
      tuman: form.tuman,
      kocha: form.kocha,
      title: form.title,
      description: form.description,
    })
      .then(() => setSuccess(true))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)', border: '1.5px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
          <svg style={{ width: '32px', height: '32px', color: '#059669' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-xs text-[#6B7A9A] uppercase tracking-widest mb-1">{t('complaint.successLabel')}</p>
        <h2 className="text-lg font-bold text-[#0A2158] mb-2">{t('complaint.successTitle')}</h2>
        <p className="text-sm text-[#6B7A9A] mb-6">{t('complaint.successDesc')}</p>
        <div className="flex gap-3 w-full max-w-xs">
          <button
            onClick={() => { setForm({ category: '', viloyat: '', tuman: '', kocha: '', title: '', description: '' }); setSuccess(false) }}
            className="btn-secondary"
          >
            {t('complaint.btnAnother')}
          </button>
          <button onClick={() => navigate('/user/my-complaints')} className="btn-primary">
            {t('complaint.btnList')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5 pb-3 border-b border-[#D0D9E8]">
        <p className="text-xs text-[#6B7A9A] uppercase tracking-widest font-semibold">{t('complaint.subtitle')}</p>
        <h2 className="text-lg font-bold text-[#0A2158] mt-0.5">{t('complaint.heading')}</h2>
      </div>

      <div className="panel">
        <div className="panel-header">
          <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          {t('complaint.formTitle')}
        </div>
        <div className="panel-body">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-300 flex items-start gap-2">
              <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">{t('complaint.category')} <span className="text-red-500">*</span></label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">{t('complaint.selectCat')}</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t('complaint.viloyat')} <span className="text-red-500">*</span></label>
              <select
                name="viloyat"
                value={form.viloyat}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">{t('complaint.selectViloyat')}</option>
                {Object.keys(REGIONS).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t('complaint.tuman')} <span className="text-red-500">*</span></label>
              <select
                name="tuman"
                value={form.tuman}
                onChange={handleChange}
                className="input-field"
                disabled={!form.viloyat}
                style={!form.viloyat ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              >
                <option value="">{t('complaint.selectTuman')}</option>
                {form.viloyat && (REGIONS[form.viloyat] || []).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t('complaint.kocha')}</label>
              <input
                type="text"
                name="kocha"
                value={form.kocha}
                onChange={handleChange}
                placeholder={t('complaint.kochaPH')}
                className="input-field"
                maxLength={100}
              />
            </div>

            <div>
              <label className="label">{t('complaint.title')} <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder={t('complaint.titlePlaceholder')}
                className="input-field"
                maxLength={100}
              />
            </div>

            <div>
              <label className="label">
                {t('complaint.desc')}{' '}
                <span className="text-[#9BB0C8] font-normal normal-case tracking-normal ml-1">(ixtiyoriy)</span>
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder={t('complaint.descPlaceholder')}
                className="input-field min-h-[110px] resize-none"
                maxLength={1000}
              />
              <p className="text-right text-xs text-[#9BB0C8] mt-1">{form.description.length}/1000</p>
            </div>

            <div className="pt-2 border-t border-[#D0D9E8]">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? t('complaint.loading') : t('complaint.btn')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
