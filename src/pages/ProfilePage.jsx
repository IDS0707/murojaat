import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useLanguage } from '../hooks/useLanguage'
import { useSettings } from '../hooks/useSettings'
import { api } from '../utils/api'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const { t } = useLanguage()
  const { dark, toggleDark, fontSize, setFontSize } = useSettings()

  // ── Info edit ──────────────────────────────────────────────────────────────
  const [editingInfo, setEditingInfo] = useState(false)
  const [infoForm, setInfoForm] = useState({ fullName: user.full_name, phone: user.phone })
  const [infoError, setInfoError] = useState('')
  const [infoSuccess, setInfoSuccess] = useState(false)

  function handleInfoChange(e) {
    setInfoForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setInfoError('')
  }
  async function handleInfoSave(e) {
    e.preventDefault()
    if (!infoForm.fullName.trim() || infoForm.fullName.trim().length < 2) {
      setInfoError(t('profile.err.short')); return
    }
    if (!infoForm.phone.trim()) {
      setInfoError(t('register.err.fill')); return
    }
    try {
      const { user: updated } = await api.updateProfile({ full_name: infoForm.fullName, phone: infoForm.phone })
      refreshUser(updated)
      setEditingInfo(false)
      setInfoSuccess(true)
      setTimeout(() => setInfoSuccess(false), 3000)
    } catch (err) {
      if (err.reason === 'phone_taken') setInfoError(t('profile.err.phoneTaken'))
      else setInfoError(err.message)
    }
  }
  function handleInfoCancel() {
    setInfoForm({ fullName: user.full_name, phone: user.phone })
    setEditingInfo(false)
    setInfoError('')
  }

  // ── Password change ────────────────────────────────────────────────────────
  const [passForm, setPassForm] = useState({ current: '', newPass: '', confirm: '' })
  const [passError, setPassError] = useState('')
  const [passSuccess, setPassSuccess] = useState(false)

  function handlePassChange(e) {
    setPassForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setPassError('')
  }
  async function handlePassSave(e) {
    e.preventDefault()
    if (!passForm.current || !passForm.newPass || !passForm.confirm) {
      setPassError(t('register.err.fill')); return
    }
    if (passForm.newPass.length < 4) {
      setPassError(t('profile.err.passShort')); return
    }
    if (passForm.newPass !== passForm.confirm) {
      setPassError(t('profile.err.passMatch')); return
    }
    try {
      await api.updateProfile({ currentPassword: passForm.current, newPassword: passForm.newPass })
      setPassForm({ current: '', newPass: '', confirm: '' })
      setPassSuccess(true)
      setTimeout(() => setPassSuccess(false), 3000)
    } catch (err) {
      if (err.reason === 'wrong_pass') setPassError(t('profile.err.wrongPass'))
      else setPassError(err.message)
    }
  }

  return (
    <div>
      <div className="mb-5 pb-3 border-b border-[#D0D9E8]">
        <p className="text-xs text-[#6B7A9A] uppercase tracking-widest font-semibold">{t('profile.subtitle')}</p>
        <h2 className="text-lg font-bold text-[#0A2158] mt-0.5">{t('profile.heading')}</h2>
      </div>

      {/* ── Success banners ── */}
      {infoSuccess && (
        <div className="mb-4 p-3 bg-green-50 border border-green-400 flex items-center gap-2">
          <svg className="w-4 h-4 text-green-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-semibold text-green-700">{t('profile.success')}</p>
        </div>
      )}
      {passSuccess && (
        <div className="mb-4 p-3 bg-green-50 border border-green-400 flex items-center gap-2">
          <svg className="w-4 h-4 text-green-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <p className="text-sm font-semibold text-green-700">{t('profile.passSuccess')}</p>
        </div>
      )}

      {/* ── Panel 1: Personal Info ── */}
      <div className="panel mb-4">
        <div className="panel-header">
          <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {t('profile.sectionTitle')}
        </div>
        <div className="panel-body">
          {/* Avatar row */}
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 bg-[#0A2158] flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-amber-300">
                {user.full_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-bold text-[#1A2744] text-base">{user.full_name}</p>
              <p className="text-xs text-[#6B7A9A]">{user.phone}</p>
              <span className="inline-block mt-1 bg-[#E8EFF8] text-[#0A2158] text-xs font-bold px-2 py-0.5 border border-[#C5D0E6] uppercase tracking-wide">
                {user.role === 'admin' ? 'Administrator' : t('profile.roleUser')}
              </span>
            </div>
          </div>

          {!editingInfo ? (
            <>
              <table className="w-full text-sm border-collapse mb-4">
                <tbody>
                  <tr className="border-b border-[#E8EDF5]">
                    <td className="py-2.5 pr-4 text-xs font-bold text-[#6B7A9A] uppercase tracking-wide w-36">{t('profile.fullname')}</td>
                    <td className="py-2.5 font-semibold text-[#1A2744]">{user.full_name}</td>
                  </tr>
                  <tr className="border-b border-[#E8EDF5]">
                    <td className="py-2.5 pr-4 text-xs font-bold text-[#6B7A9A] uppercase tracking-wide">{t('profile.phone')}</td>
                    <td className="py-2.5 font-mono text-[#1A2744]">{user.phone}</td>
                  </tr>
                  <tr className="border-b border-[#E8EDF5]">
                    <td className="py-2.5 pr-4 text-xs font-bold text-[#6B7A9A] uppercase tracking-wide">{t('profile.role')}</td>
                    <td className="py-2.5 text-[#1A2744]">{user.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser')}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-xs font-bold text-[#6B7A9A] uppercase tracking-wide">ID</td>
                    <td className="py-2.5 font-mono text-xs text-[#9BB0C8]">{user.id}</td>
                  </tr>
                </tbody>
              </table>
              {user.role !== 'admin' && (
                <button onClick={() => setEditingInfo(true)} className="btn-secondary">
                  {t('profile.btnEdit')}
                </button>
              )}
            </>
          ) : (
            <form onSubmit={handleInfoSave} className="space-y-4 mb-2">
              {infoError && (
                <div className="p-3 bg-red-50 border border-red-300">
                  <p className="text-sm text-red-600">{infoError}</p>
                </div>
              )}
              <div>
                <label className="label">{t('profile.fullname')}</label>
                <input
                  type="text"
                  name="fullName"
                  value={infoForm.fullName}
                  onChange={handleInfoChange}
                  className="input-field"
                  autoFocus
                />
              </div>
              <div>
                <label className="label">{t('profile.phone')}</label>
                <input
                  type="text"
                  name="phone"
                  value={infoForm.phone}
                  onChange={handleInfoChange}
                  className="input-field"
                  placeholder={t('profile.phonePlaceholder')}
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={handleInfoCancel} className="btn-secondary">
                  {t('profile.btnCancel')}
                </button>
                <button type="submit" className="btn-primary">
                  {t('profile.btnSave')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ── Panel 2: Change Password ── */}
      {user.role !== 'admin' && (
        <div className="panel mb-4">
          <div className="panel-header">
            <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            {t('profile.changePass')}
          </div>
          <div className="panel-body">
            <form onSubmit={handlePassSave} className="space-y-4">
              {passError && (
                <div className="p-3 bg-red-50 border border-red-300">
                  <p className="text-sm text-red-600">{passError}</p>
                </div>
              )}
              <div>
                <label className="label">{t('profile.currentPass')}</label>
                <input
                  type="password"
                  name="current"
                  value={passForm.current}
                  onChange={handlePassChange}
                  className="input-field"
                  autoComplete="current-password"
                />
              </div>
              <div>
                <label className="label">{t('profile.newPass')}</label>
                <input
                  type="password"
                  name="newPass"
                  value={passForm.newPass}
                  onChange={handlePassChange}
                  className="input-field"
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="label">{t('profile.confirmPass')}</label>
                <input
                  type="password"
                  name="confirm"
                  value={passForm.confirm}
                  onChange={handlePassChange}
                  className="input-field"
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="btn-primary">
                {t('profile.btnSave')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Panel 3: Appearance Settings ── */}
      <div className="panel mb-4">
        <div className="panel-header">
          <svg className="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          {t('profile.appearance')}
        </div>
        <div className="panel-body space-y-5">
          {/* Light / Dark mode segment */}
          <div>
            <p className="text-sm font-semibold text-[#1A2744] mb-3">
              {dark ? t('profile.darkMode') : t('profile.lightMode')}
            </p>
            <div className="flex gap-0 border border-[#C5D0E6] overflow-hidden rounded-sm">
              {/* Light mode */}
              <button
                onClick={() => dark && toggleDark()}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors ${
                  !dark
                    ? 'bg-[#1B3878] text-white'
                    : 'bg-white text-[#6B7A9A] hover:bg-[#EEF3FB] hover:text-[#1B3878]'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                {t('profile.lightMode')}
              </button>
              <div className="w-px bg-[#C5D0E6]" />
              {/* Dark mode */}
              <button
                onClick={() => !dark && toggleDark()}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors ${
                  dark
                    ? 'bg-[#0c1e4a] text-amber-300'
                    : 'bg-white text-[#6B7A9A] hover:bg-[#EEF3FB] hover:text-[#1B3878]'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
                {t('profile.darkMode')}
              </button>
            </div>
          </div>
          <div className="border-t border-[#E8EDF5]" />
          {/* Font size */}
          <div>
            <p className="text-sm font-semibold text-[#1A2744] mb-3">{t('profile.fontSize')}</p>
            <div className="flex gap-2">
              {[
                { key: 'sm', label: t('profile.fontSm'), textClass: 'text-xs' },
                { key: 'md', label: t('profile.fontMd'), textClass: 'text-sm' },
                { key: 'lg', label: t('profile.fontLg'), textClass: 'text-base' },
              ].map(({ key, label, textClass }) => (
                <button
                  key={key}
                  onClick={() => setFontSize(key)}
                  className={`flex-1 py-2.5 border rounded-sm font-semibold transition-colors ${textClass} ${
                    fontSize === key
                      ? 'bg-[#0A2158] text-white border-[#0A2158]'
                      : 'bg-white text-[#0A2158] border-[#B0BDD4] hover:border-[#0A2158]'
                  }`}
                >
                  A — {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info note */}
      <div className="p-3 bg-[#E8EFF8] border border-[#C5D0E6] flex gap-2 text-xs text-[#3A4D6B]">
        <svg className="w-4 h-4 shrink-0 mt-0.5 text-[#0A2158]" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        {t('profile.subtitle')} — localStorage
      </div>
    </div>
  )
}
