import { createContext, useContext, useState, useEffect } from 'react'
import { translations, LANGUAGES } from '../i18n/index'

const LANG_KEY = 'xmp_language'
const CYRILLIC_LANGS = ['ru', 'uz-cyr']

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    return localStorage.getItem(LANG_KEY) || 'uz'
  })

  useEffect(() => {
    if (CYRILLIC_LANGS.includes(lang)) {
      document.documentElement.classList.add('lang-cyr')
    } else {
      document.documentElement.classList.remove('lang-cyr')
    }
  }, [lang])

  function setLang(code) {
    localStorage.setItem(LANG_KEY, code)
    setLangState(code)
  }

  function t(key) {
    const dict = translations[lang] || translations['uz']
    return dict[key] ?? translations['uz'][key] ?? key
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
