import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { currentWeekKeys, TR_DAYS } from '../utils/helpers'
import { CheckIcon } from './Icons'

export default function WeekSummary() {
  const { data } = useApp()

  const stats = useMemo(() => {
    const weekKeys = currentWeekKeys()
    const days = weekKeys.map((k) => data[k]).filter(Boolean)
    const completed = weekKeys.filter((k) => data[k]?.completed).length
    const planned = days.length
    let totalVolume = 0
    let totalExercises = 0
    weekKeys.forEach((k) => {
      const d = data[k]
      if (d?.completed) {
        d.exercises.forEach((e) => {
          totalVolume += Number(e.weight) || 0
          totalExercises += 1
        })
      }
    })
    return { weekKeys, completed, planned, totalVolume, totalExercises }
  }, [data])

  return (
    <section className="card p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold">Bu Hafta</h3>
        <span className="text-xs text-muted tabular-nums">
          {stats.completed} / {stats.planned} gün tamamlandı
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="card-muted p-3 text-center">
          <div className="text-xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
            {stats.completed}
          </div>
          <div className="text-xs text-muted mt-0.5">Gün</div>
        </div>
        <div className="card-muted p-3 text-center">
          <div className="text-xl font-bold tabular-nums">{stats.totalExercises}</div>
          <div className="text-xs text-muted mt-0.5">Hareket</div>
        </div>
        <div className="card-muted p-3 text-center">
          <div className="text-xl font-bold tabular-nums">{stats.totalVolume.toFixed(0)}</div>
          <div className="text-xs text-muted mt-0.5">Hacim (kg)</div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {stats.weekKeys.map((k, i) => {
          const d = data[k]
          const done = d?.completed
          const planned = !!d
          return (
            <div key={k} className="flex flex-col items-center gap-1.5">
              <div className="text-[11px] text-muted">{TR_DAYS[i]}</div>
              <div
                className="w-full h-10 rounded-lg flex items-center justify-center text-xs border"
                style={{
                  background: done ? 'var(--accent-soft)' : planned ? 'var(--surface-2)' : 'transparent',
                  borderColor: done ? 'var(--accent)' : 'var(--border)',
                  color: done ? 'var(--accent)' : 'var(--text-muted)',
                }}
                title={d ? d.program : 'Boş'}
              >
                {done ? <CheckIcon size={15} /> : planned ? '•' : ''}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
