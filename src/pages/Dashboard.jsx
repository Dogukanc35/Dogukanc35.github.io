import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import WorkoutCard from '../components/WorkoutCard'
import WeekSummary from '../components/WeekSummary'
import ProgramModal from '../components/ProgramModal'
import { formatDateTR, shiftDayKey } from '../utils/helpers'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons'

export default function Dashboard() {
  const { today } = useApp()
  const location = useLocation()
  const [selected, setSelected] = useState(location.state?.date || today)
  const [programModal, setProgramModal] = useState(false)

  useEffect(() => {
    if (location.state?.date) {
      setSelected(location.state.date)
    }
  }, [location.state?.date])

  const isToday = selected === today

  return (
    <div className="space-y-5">
      {/* Kompakt tarih seçici */}
      <div className="card p-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelected((d) => shiftDayKey(d, -1))}
          className="btn-icon"
          aria-label="Önceki gün"
        >
          <ChevronLeftIcon size={20} />
        </button>

        <div className="text-center min-w-0 flex-1">
          <div className="text-sm font-bold truncate">
            {isToday ? 'Bugün' : formatDateTR(selected, { short: true })}
          </div>
          <div className="text-xs text-muted truncate">
            {formatDateTR(selected, { withDay: true })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!isToday && (
            <button
              type="button"
              onClick={() => setSelected(today)}
              className="btn-secondary !min-h-[40px] !px-2.5 text-xs font-semibold"
            >
              Bugün
            </button>
          )}
          <button
            type="button"
            onClick={() => setSelected((d) => shiftDayKey(d, 1))}
            className="btn-icon"
            aria-label="Sonraki gün"
          >
            <ChevronRightIcon size={20} />
          </button>
        </div>
      </div>

      {/* Günün antrenmanı */}
      <WorkoutCard dKey={selected} onChangeProgram={() => setProgramModal(true)} />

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
