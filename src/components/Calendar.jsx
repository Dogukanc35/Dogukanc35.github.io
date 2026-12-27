import { useState } from 'react'
import { TR_DAYS, TR_MONTHS, dateKey, weekdayIndex } from '../utils/helpers'
import { useApp } from '../context/AppContext'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

export default function Calendar({ selected, onSelect }) {
  const { data, today } = useApp()
  const sel = new Date(selected + 'T00:00:00')
  const [view, setView] = useState({ y: sel.getFullYear(), m: sel.getMonth() })

  const firstOfMonth = new Date(view.y, view.m, 1)
  const startOffset = weekdayIndex(firstOfMonth)
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const prevMonth = () =>
    setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }))
  const nextMonth = () =>
    setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }))

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={prevMonth}
          className="btn-icon"
          aria-label="Önceki ay"
        >
          <ChevronLeftIcon size={20} />
        </button>
        <div className="font-bold text-base">
          {TR_MONTHS[view.m]} {view.y}
        </div>
        <button
          type="button"
          onClick={nextMonth}
          className="btn-icon"
          aria-label="Sonraki ay"
        >
          <ChevronRightIcon size={20} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-medium text-muted">
        {TR_DAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (d === null) return <div key={`e${i}`} />
          const key = dateKey(new Date(view.y, view.m, d))
          const day = data[key]
          const isToday = key === today
          const isSelected = key === selected
          const completed = day?.completed
          const hasProgram = !!day

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className="relative aspect-square rounded-xl text-sm font-semibold tabular-nums flex items-center justify-center transition-colors min-h-[42px]"
              style={{
                background: isSelected
                  ? 'var(--accent)'
                  : completed
                    ? 'var(--accent-soft)'
                    : hasProgram
                      ? 'var(--surface-2)'
                      : 'transparent',
                border: isToday && !isSelected
                  ? '2px solid var(--accent)'
                  : hasProgram && !isSelected
                    ? '1px solid var(--border)'
                    : '1px solid transparent',
                color: isSelected
                  ? 'var(--accent-text)'
                  : completed
                    ? 'var(--accent)'
                    : 'var(--text)',
              }}
              title={day ? day.program : 'Program yok'}
            >
              {d}
              {hasProgram && !isSelected && (
                <span
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                  style={{
                    background: completed ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs text-muted flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--accent)' }} />
          Tamamlandı
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--text-muted)' }} />
          Planlı
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: 'var(--accent)' }} />
          Bugün
        </span>
      </div>
    </div>
  )
}
