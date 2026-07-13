import { Suspense, lazy } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Background3D from './components/Background3D'
import Navbar from './components/Navbar'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Charts = lazy(() => import('./pages/Charts'))
const Settings = lazy(() => import('./pages/Settings'))

function Loader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div
        className="w-12 h-12 rounded-full animate-spin"
        style={{
          border: '3px solid rgba(255,255,255,0.15)',
          borderTopColor: '#ff006e',
        }}
      />
    </div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <>
      <Background3D />
      <Navbar />
      <main className="relative z-10 max-w-6xl mx-auto px-3 sm:px-6 pt-28 pb-16">
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<Loader />}>
            <Routes location={location}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/grafikler" element={<Charts />} />
              <Route path="/ayarlar" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      <footer className="relative z-10 text-center text-xs opacity-50 pb-6">
        <p>FitTrack 3D · React + Three.js + Recharts · Verileriniz tarayıcınızda saklanır</p>
        <p className="mt-1 font-semibold text-white/70">Doğukan Gökçeoğlu tarafından tasarlandı 🚀</p>
      </footer>
    </>
  )
}
