import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const LINKS = [
  { to: '/', label: 'Dashboard', icon: '🏠' },
  { to: '/grafikler', label: 'Grafikler', icon: '📊' },
  { to: '/ayarlar', label: 'Ayarlar', icon: '⚙️' },
]

export default function Navbar() {
  const { theme, toggleTheme } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const showBack = location.pathname !== '/'
  const [deferredPrompt, setDeferredPrompt] = useState(null)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setDeferredPrompt(null)
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4">
      <div className="glass-strong neon-border max-w-6xl mx-auto flex items-center justify-between gap-2 px-4 sm:px-6 py-3">
        {/* Logo */}
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="btn-ghost !px-3 !py-2 text-sm"
              aria-label="Geri"
              title="Geri"
            >
              ←
            </button>
          )}
          <NavLink to="/" className="flex items-center gap-2 group">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-black animate-float"
              style={{
                background: 'linear-gradient(135deg, #667eea, #ff006e)',
                boxShadow: '0 0 20px rgba(255,0,110,0.5)',
              }}
            >
              💪
            </span>
            <span className="hidden sm:block font-extrabold text-lg tracking-tight neon-text">
              FitTrack&nbsp;3D
            </span>
          </NavLink>
        </div>

        {/* Linkler */}
        <div className="flex items-center gap-1 sm:gap-2">
          {deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="px-3 sm:px-4 py-2 rounded-xl text-sm font-bold text-white shadow-lg animate-pulse"
              style={{ background: 'linear-gradient(135deg, #ff006e, #764ba2)' }}
            >
              📱 <span className="hidden sm:inline">Yükle</span>
            </button>
          )}

          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                  isActive
                    ? 'text-white shadow-lg'
                    : 'opacity-70 hover:opacity-100 hover:bg-white/10'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'linear-gradient(135deg, #667eea, #764ba2)' }
                  : undefined
              }
            >
              <span>{l.icon}</span>
              <span className="hidden sm:inline">{l.label}</span>
            </NavLink>
          ))}

          {/* Tema toggle */}
          <button
            onClick={toggleTheme}
            className="ml-1 w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all duration-300 hover:scale-110"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
            title={theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
            aria-label="Tema değiştir"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  )
}
