import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeftIcon, DumbbellIcon, SettingsIcon } from './Icons'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const isSettings = location.pathname === '/ayarlar'
  const [deferredPrompt, setDeferredPrompt] = useState(null)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') setDeferredPrompt(null)
  }

  return (
    <header
      className="sticky top-0 z-30 border-b"
      style={{
        background: 'var(--bg)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isSettings ? (
            <button
              onClick={() => navigate(-1)}
              className="btn-icon"
              aria-label="Geri"
            >
              <ChevronLeftIcon size={20} />
            </button>
          ) : (
            <NavLink to="/" className="flex items-center gap-2.5">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                <DumbbellIcon size={20} />
              </span>
              <span className="font-bold text-lg tracking-tight">FitTrack</span>
            </NavLink>
          )}
          {isSettings && <span className="font-bold text-lg tracking-tight">Ayarlar</span>}
        </div>

        <div className="flex items-center gap-2">
          {deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="btn-primary !min-h-[40px] !px-3 text-sm"
            >
              Yükle
            </button>
          )}

          {!isSettings && (
            <NavLink
              to="/ayarlar"
              className="btn-icon"
              aria-label="Ayarlar"
              title="Ayarlar ve Yedekleme"
            >
              <SettingsIcon size={20} />
            </NavLink>
          )}
        </div>
      </div>
    </header>
  )
}
