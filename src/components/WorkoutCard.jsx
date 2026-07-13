import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { formatDateTR } from '../utils/helpers'
import Modal from './Modal'
import ExerciseForm from './ExerciseForm'

function ExerciseRow({ dKey, ex }) {
  const { updateExercise, deleteExercise } = useApp()
  const [editing, setEditing] = useState(false)
  const [quickWeight, setQuickWeight] = useState(ex.weight)

  // Dış kaynaklı ağırlık değişiminde (ör. düzenleme modalı) inputu senkronla
  useEffect(() => {
    setQuickWeight(ex.weight)
  }, [ex.weight])

  const prev =
    ex.history && ex.history.length >= 2
      ? ex.history[ex.history.length - 2].weight
      : null
  const diff = prev != null ? +(ex.weight - prev).toFixed(2) : null

  const saveQuick = () => {
    const w = Number(quickWeight)
    if (!Number.isNaN(w) && w !== ex.weight) updateExercise(dKey, ex.id, { weight: w })
  }

  return (
    <div className="glass !rounded-xl p-4 group" >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-semibold truncate">{ex.name}</h4>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs opacity-70">
            {ex.sets && <span>🔁 {ex.sets}</span>}
            {ex.rest && <span>⏱ {ex.rest}</span>}
            {ex.tactic && <span>🎯 {ex.tactic}</span>}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setEditing(true)}
            className="w-8 h-8 rounded-lg hover:bg-white/10 transition-colors"
            title="Düzenle"
          >
            ✏️
          </button>
          <button
            onClick={() => deleteExercise(dKey, ex.id)}
            className="w-8 h-8 rounded-lg hover:bg-accent/20 transition-colors"
            title="Sil"
          >
            🗑
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 gap-2">
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.5"
            value={quickWeight}
            onChange={(e) => setQuickWeight(e.target.value)}
            onBlur={saveQuick}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="w-20 px-2 py-1 rounded-lg text-center font-bold text-lg outline-none"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}
          />
          <span className="text-sm opacity-60">kg</span>
        </div>
        {diff != null && diff !== 0 && (
          <span
            className="text-xs font-bold px-2 py-1 rounded-lg"
            style={{
              background: diff > 0 ? 'rgba(39,174,96,0.2)' : 'rgba(255,0,110,0.2)',
              color: diff > 0 ? '#27ae60' : '#ff006e',
            }}
          >
            {diff > 0 ? '▲' : '▼'} {Math.abs(diff)} kg
          </span>
        )}
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Hareketi Düzenle">
        <ExerciseForm
          initial={ex}
          onSubmit={(patch) => {
            updateExercise(dKey, ex.id, patch)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      </Modal>
    </div>
  )
}

export default function WorkoutCard({ dKey, onChangeProgram }) {
  const { data, toggleDayCompleted, addExercise } = useApp()
  const [adding, setAdding] = useState(false)
  const day = data[dKey]

  return (
    <div className="glass-strong neon-border p-6 h-full flex flex-col animate-slide-in">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <p className="text-xs uppercase tracking-widest opacity-60">
            {formatDateTR(dKey, { withDay: true })}
          </p>
          <h2 className="text-2xl font-extrabold neon-text mt-1">
            {day ? day.program : 'Program Yok'}
          </h2>
        </div>
        {day && (
          <button
            onClick={() => toggleDayCompleted(dKey)}
            className="shrink-0 px-3 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{
              background: day.completed ? 'rgba(39,174,96,0.25)' : 'rgba(255,255,255,0.06)',
              border: `1px solid ${day.completed ? '#27ae60' : 'rgba(255,255,255,0.15)'}`,
              color: day.completed ? '#27ae60' : 'inherit',
            }}
          >
            {day.completed ? '✓ Tamamlandı' : '○ İşaretle'}
          </button>
        )}
      </div>

      {day ? (
        <>
          <div className="flex gap-2 mt-3 mb-4">
            <button onClick={onChangeProgram} className="btn-ghost text-sm">
              🔄 Programı Değiştir
            </button>
            <button onClick={() => setAdding(true)} className="btn-ghost text-sm">
              ➕ Hareket Ekle
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto pr-1 flex-1" style={{ maxHeight: '460px' }}>
            {day.exercises.length === 0 && (
              <p className="opacity-60 text-sm py-8 text-center">
                Henüz hareket yok. “Hareket Ekle” ile başla.
              </p>
            )}
            {day.exercises.map((ex) => (
              <ExerciseRow key={ex.id} dKey={dKey} ex={ex} />
            ))}
          </div>

          {day.exercises.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
              <span className="opacity-70">{day.exercises.length} hareket</span>
              <span className="opacity-70">
                Toplam hacim:{' '}
                <span className="font-bold neon-text">
                  {day.exercises.reduce((s, e) => s + (Number(e.weight) || 0), 0).toFixed(1)} kg
                </span>
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 gap-4">
          <span className="text-5xl animate-float">🏋️</span>
          <p className="opacity-70">Bu gün için planlanmış antrenman yok.</p>
          <button onClick={onChangeProgram} className="btn-neon">
            Program Ekle
          </button>
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Yeni Hareket Ekle">
        <ExerciseForm
          onSubmit={(ex) => {
            addExercise(dKey, ex)
            setAdding(false)
          }}
          onCancel={() => setAdding(false)}
        />
      </Modal>
    </div>
  )
}
