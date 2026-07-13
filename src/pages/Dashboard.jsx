import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Hero3D from '../components/Hero3D'
import Calendar from '../components/Calendar'
import WorkoutCard from '../components/WorkoutCard'
import WeekSummary from '../components/WeekSummary'
import ProgramModal from '../components/ProgramModal'
import { formatDateTR } from '../utils/helpers'

export default function Dashboard() {
  const { today } = useApp()
  const [selected, setSelected] = useState(today)
  const [programModal, setProgramModal] = useState(false)

  return (
    <div className="space-y-8">
      <Hero3D />

      {/* 2 sütunlu ana alan */}
      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Sol: Takvim */}
        <div className="lg:col-span-2 glass-strong neon-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span>🗓️</span> Takvim
            </h3>
            {selected !== today && (
              <button
                onClick={() => setSelected(today)}
                className="btn-ghost !px-3 !py-1.5 text-xs"
              >
                Bugüne Dön
              </button>
            )}
          </div>
          <Calendar selected={selected} onSelect={setSelected} />

          <div className="mt-5 pt-5 border-t border-white/10">
            <p className="text-sm opacity-70 mb-2">
              Seçili gün: <span className="font-semibold">{formatDateTR(selected)}</span>
            </p>
            <button onClick={() => setProgramModal(true)} className="btn-neon w-full">
              ➕ Program Seç / Ekle
            </button>
          </div>
        </div>

        {/* Sağ: Günün workout detayları */}
        <div className="lg:col-span-3">
          <WorkoutCard dKey={selected} onChangeProgram={() => setProgramModal(true)} />
        </div>
      </div>

      {/* Haftanın özeti */}
      <WeekSummary />

      <ProgramModal
        open={programModal}
        onClose={() => setProgramModal(false)}
        dKey={selected}
      />
    </div>
  )
}
