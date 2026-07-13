import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { currentWeekKeys, TR_DAYS } from '../utils/helpers'

function StatCard({ icon, label, value, sub, delay = 0 }) {
  return (
    <div
      className="glass p-5 hover:scale-[1.04] hover:-translate-y-1 transition-all duration-300 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
    >
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-3xl font-extrabold neon-text">{value}</div>
      <div className="text-sm font-medium mt-1">{label}</div>
      {sub && <div className="text-xs opacity-60 mt-0.5">{sub}</div>}
    </div>
  )
}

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
    <section className="mt-8">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span>📅</span> Haftanın Özeti
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="✅"
          label="Tamamlanan"
          value={stats.completed}
          sub={`${stats.planned} planlı günden`}
          delay={0}
        />
        <StatCard
          icon="🏋️"
          label="Toplam Hareket"
          value={stats.totalExercises}
          sub="bu hafta yapılan"
          delay={80}
        />
        <StatCard
          icon="⚡"
          label="Toplam Hacim"
          value={`${stats.totalVolume.toFixed(0)}`}
          sub="kg (tamamlanan)"
          delay={160}
        />
        <StatCard
          icon="🔥"
          label="Tutarlılık"
          value={`%${stats.planned ? Math.round((stats.completed / 7) * 100) : 0}`}
          sub="haftalık (7 gün)"
          delay={240}
        />
      </div>

      {/* Haftalık mini takvim çubuğu */}
      <div className="glass mt-4 p-4 flex justify-between gap-2">
        {stats.weekKeys.map((k, i) => {
          const d = data[k]
          const done = d?.completed
          const planned = !!d
          return (
            <div key={k} className="flex-1 flex flex-col items-center gap-2">
              <div className="text-xs opacity-60">{TR_DAYS[i]}</div>
              <div
                className="w-full h-12 rounded-lg transition-all duration-300 hover:scale-105 flex items-center justify-center text-xs"
                style={{
                  background: done
                    ? 'linear-gradient(180deg, rgba(39,174,96,0.5), rgba(39,174,96,0.15))'
                    : planned
                      ? 'linear-gradient(180deg, rgba(102,126,234,0.45), rgba(102,126,234,0.12))'
                      : 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
                title={d ? d.program : 'Boş'}
              >
                {done ? '✓' : planned ? '•' : ''}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
