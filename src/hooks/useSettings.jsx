import { createContext, useContext, useState, useEffect } from 'react'

const DARK_KEY = 'xmp_dark'
const FONT_KEY = 'xmp_font'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [dark, setDarkState] = useState(() => localStorage.getItem(DARK_KEY) === '1')
  const [fontSize, setFontSizeState] = useState(() => localStorage.getItem(FONT_KEY) || 'md')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg')
    document.documentElement.classList.add('font-' + fontSize)
  }, [fontSize])

  function toggleDark() {
    const next = !dark
    localStorage.setItem(DARK_KEY, next ? '1' : '0')
    setDarkState(next)
  }

  function setFontSize(size) {
    localStorage.setItem(FONT_KEY, size)
    setFontSizeState(size)
  }

  return (
    <SettingsContext.Provider value={{ dark, toggleDark, fontSize, setFontSize }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
