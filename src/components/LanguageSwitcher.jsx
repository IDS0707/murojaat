import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '../hooks/useLanguage'

export default function LanguageSwitcher({ dark = false }) {
  const { lang, setLang, languages } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const current = languages.find((l) => l.code === lang) || languages[0]

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const btnColor = dark
    ? { color: '#7A9BBF', border: '1px solid #1A3050', background: 'transparent' }
    : { color: '#6B7A9A', border: '1px solid #B0BDD4', background: 'transparent' }

  const btnHoverStyle = dark
    ? { background: '#1A3050', color: '#FFFFFF' }
    : { background: '#E8EFF8', color: '#0A2158' }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={btnColor}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors select-none"
        onMouseEnter={(e) => Object.assign(e.currentTarget.style, btnHoverStyle)}
        onMouseLeave={(e) => Object.assign(e.currentTarget.style, btnColor)}
        title="Change language"
      >
        <span>{current.flag}</span>
        <span>{current.short}</span>
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 z-50 min-w-[148px] py-1"
          style={{ background: '#FFFFFF', border: '1px solid #DDE3ED', boxShadow: '0 4px 16px rgba(10,33,88,0.12)' }}
        >
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => { setLang(l.code); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-left transition-colors"
              style={
                l.code === lang
                  ? { background: '#0A2158', color: '#FFFFFF' }
                  : { background: 'transparent', color: '#1A2744' }
              }
              onMouseEnter={(e) => {
                if (l.code !== lang) Object.assign(e.currentTarget.style, { background: '#EEF3FB', color: '#0A2158' })
              }}
              onMouseLeave={(e) => {
                if (l.code !== lang) Object.assign(e.currentTarget.style, { background: 'transparent', color: '#1A2744' })
              }}
            >
              <span>{l.flag}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
