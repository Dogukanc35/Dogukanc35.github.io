import { useState } from 'react'
import { TR_DAYS, TR_MONTHS, dateKey, weekdayIndex } from '../utils/helpers'
import { useApp } from '../context/AppContext'

export default function Calendar({ selected, onSelect }) {
  const { data, today } = useApp()
  const sel = new Date(selected + 'T00:00:00')
  const [view, setView] = useState({ y: sel.getFullYear(), m: sel.getMonth() })

  const firstOfMonth = new Date(view.y, view.m, 1)
  const startOffset = weekdayIndex(firstOfMonth) // Pzt=0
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
        <button onClick={prevMonth} className="btn-ghost !px-3 !py-1.5" aria-label="Önceki ay">
          ‹
        </button>
        <div className="font-bold text-lg">
          {TR_MONTHS[view.m]} {view.y}
        </div>
        <button onClick={nextMonth} className="btn-ghost !px-3 !py-1.5" aria-label="Sonraki ay">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold opacity-60">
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
              onClick={() => onSelect(key)}
              className={`relative aspect-square rounded-xl text-sm font-semibold flex items-center justify-center transition-all duration-200 hover:scale-110 ${
                isSelected ? 'scale-105' : ''
              }`}
              style={{
                background: isSelected
                  ? 'linear-gradient(135deg, #667eea, #ff006e)'
                  : hasProgram
                    ? completed
                      ? 'rgba(39, 174, 96, 0.22)'
                      : 'rgba(102, 126, 234, 0.18)'
                    : 'rgba(255,255,255,0.04)',
                border: isToday
                  ? '2px solid #ff006e'
                  : '1px solid rgba(255,255,255,0.08)',
                boxShadow: isSelected ? '0 4px 18px rgba(255,0,110,0.45)' : 'none',
                color: isSelected ? '#fff' : 'inherit',
              }}
              title={day ? day.program : 'Program yok'}
            >
              {d}
              {hasProgram && !isSelected && (
                <span
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                  style={{ background: completed ? '#27ae60' : '#667eea' }}
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs opacity-70 flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: '#27ae60' }} /> Tamamlandı
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: '#667eea' }} /> Planlı
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full border-2" style={{ borderColor: '#ff006e' }} /> Bugün
        </span>
      </div>
    </div>
  )
}
