import { useState, useEffect, createContext, useContext } from 'react'
import { saveToken } from '../utils/api'

const USER_KEY = 'xmp_current_user'

function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) || null } catch { return null }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => getStoredUser())

  // Persist user + token, then update state
  function setUser(userObj, token) {
    if (userObj) {
      localStorage.setItem(USER_KEY, JSON.stringify(userObj))
      if (token) saveToken(token)
    } else {
      localStorage.removeItem(USER_KEY)
      saveToken(null)
    }
    setUserState(userObj)
  }

  // Keep in sync if another tab changes storage
  useEffect(() => {
    const handler = () => setUserState(getStoredUser())
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  function refreshUser(updatedUser) {
    if (updatedUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(updatedUser))
      setUserState(updatedUser)
    } else {
      setUserState(getStoredUser())
    }
  }

  function logout() {
    setUser(null, null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
