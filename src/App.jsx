import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import RestTimerBar from './components/RestTimerBar'
import UndoToast from './components/UndoToast'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Program = lazy(() => import('./pages/Program'))
const Charts = lazy(() => import('./pages/Charts'))
const Settings = lazy(() => import('./pages/Settings'))

function Loader() {
  return (
    <div className="py-20 text-center text-sm text-muted">
      Yükleniyor...
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main
        className="flex-1 w-full max-w-2xl mx-auto px-4 pt-5"
        style={{ paddingBottom: 'calc(180px + env(safe-area-inset-bottom, 0px))' }}
      >
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/program" element={<Program />} />
            <Route path="/gelisim" element={<Charts />} />
            <Route path="/grafikler" element={<Navigate to="/gelisim" replace />} />
            <Route path="/ayarlar" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      <UndoToast />
      <RestTimerBar />
      <BottomNav />
    </div>
  )
}
