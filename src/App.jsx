import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { LanguageProvider } from './hooks/useLanguage'
import { SettingsProvider } from './hooks/useSettings'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import AdminLoginPage from './pages/AdminLoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard from './pages/Dashboard'
import NewComplaintPage from './pages/NewComplaintPage'
import MyComplaintsPage from './pages/MyComplaintsPage'
import ProfilePage from './pages/ProfilePage'
import AdminPage from './pages/AdminPage'

const APP_MODE = import.meta.env.VITE_APP_MODE || 'user'

function RedirectByRole() {
  const { user } = useAuth()
  if (!user) {
    if (APP_MODE === 'admin') return <Navigate to="/admin/login" replace />
    return <Navigate to="/user/login" replace />
  }
  if (user.role === 'admin') return <Navigate to="/admin/panel" replace />
  return <Navigate to="/user/dashboard" replace />
}

function App() {
  return (
    <SettingsProvider>
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {APP_MODE === 'user' && <>
            {/* ── USER APP ── */}
            <Route path="/user/login" element={<LoginPage />} />
            <Route path="/user/register" element={<RegisterPage />} />
            <Route path="/user/dashboard" element={<ProtectedRoute expectedRole="user"><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/user/complaints/new" element={<ProtectedRoute expectedRole="user"><Layout><NewComplaintPage /></Layout></ProtectedRoute>} />
            <Route path="/user/my-complaints" element={<ProtectedRoute expectedRole="user"><Layout><MyComplaintsPage /></Layout></ProtectedRoute>} />
            <Route path="/user/profile" element={<ProtectedRoute expectedRole="user"><Layout><ProfilePage /></Layout></ProtectedRoute>} />
            <Route path="/login" element={<Navigate to="/user/login" replace />} />
            <Route path="/register" element={<Navigate to="/user/register" replace />} />
            <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />
            <Route path="/complaints/new" element={<Navigate to="/user/complaints/new" replace />} />
            <Route path="/my-complaints" element={<Navigate to="/user/my-complaints" replace />} />
            <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
          </>}

          {APP_MODE === 'admin' && <>
            {/* ── ADMIN APP ── */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/panel" element={<ProtectedRoute expectedRole="admin"><AdminLayout><AdminPage /></AdminLayout></ProtectedRoute>} />
            <Route path="/admin" element={<Navigate to="/admin/panel" replace />} />
          </>}

          {/* Catch-all */}
          <Route path="*" element={<RedirectByRole />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </LanguageProvider>
    </SettingsProvider>
  )
}

export default App
