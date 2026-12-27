import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { formatDateTR, parseRestSeconds, parseSetsSpec } from '../utils/helpers'
import Modal from './Modal'
import ExerciseForm from './ExerciseForm'
import {
  CheckIcon,
  EditIcon,
  MinusIcon,
  PlusIcon,
  TimerIcon,
  TrashIcon,
} from './Icons'

function buildInitialSets(ex, lastData) {
  if (Array.isArray(ex.setLogs) && ex.setLogs.length > 0) {
    return ex.setLogs.map((s) => ({
      weight: Number(s.weight) || 0,
      reps: Math.max(1, Number(s.reps) || 10),
      done: !!s.done,
    }))
  }
  const spec = parseSetsSpec(ex.sets)
  const defaultWeight =
    Number(ex.weight) > 0
      ? Number(ex.weight)
      : Number(lastData?.weight ?? 0)
  const defaultReps = lastData?.reps || spec.reps || 10
  return Array.from({ length: spec.sets }, () => ({
    weight: defaultWeight,
    reps: defaultReps,
    done: false,
  }))
}

function getWeightStep(w) {
  return Number(w) < 15 ? 1 : 2.5
}

function ExerciseLoggerCard({ dKey, ex }) {
  const { updateExercise, deleteExercise, getLastExerciseData, startRestTimer } = useApp()
  const [editing, setEditing] = useState(false)

  const lastData = useMemo(
    () => getLastExerciseData(ex.name, dKey),
    [getLastExerciseData, ex.name, dKey],
  )

  const sets = useMemo(() => buildInitialSets(ex, lastData), [ex, lastData])
  const completedCount = sets.filter((s) => s.done).length
  const allDone = sets.length > 0 && completedCount === sets.length
  const restSeconds = useMemo(() => parseRestSeconds(ex.rest), [ex.rest])

  // Aktif set: ilk tamamlanmamış set
  const [activeIdx, setActiveIdx] = useState(() => {
    const firstUndone = sets.findIndex((s) => !s.done)
    return firstUndone >= 0 ? firstUndone : 0
  })

  // Dışarıdan set sayısı değişirse indexi koru
  useEffect(() => {
    if (activeIdx >= sets.length) {
      setActiveIdx(Math.max(0, sets.length - 1))
    }
  }, [sets.length, activeIdx])

  const [expanded, setExpanded] = useState(!allDone)

  const currentSet = sets[activeIdx] || sets[0]

  const commitSets = (nextSets, weightForHistory) => {
    const patch = { setLogs: nextSets }
    if (weightForHistory !== undefined) {
      patch.weight = weightForHistory
    }
    updateExercise(dKey, ex.id, patch)
  }

  const updateCurrentSet = (field, value) => {
    const clean =
      field === 'weight'
        ? Math.max(0, Math.round((Number(value) || 0) * 100) / 100)
        : Math.max(1, Math.round(Number(value) || 1))
    const nextSets = sets.map((s, idx) =>
      idx === activeIdx ? { ...s, [field]: clean } : s,
    )
    const weightForHistory =
      field === 'weight' ? clean : undefined
    commitSets(nextSets, weightForHistory)
  }

  const adjustCurrent = (field, delta) => {
    const val = currentSet[field]
    updateCurrentSet(field, +(Number(val) + delta).toFixed(2))
  }

  const toggleSetDone = (idx) => {
    const target = sets[idx]
    if (!target) return
    const markingDone = !target.done
    const nextSets = sets.map((s, i) =>
      i === idx ? { ...s, done: markingDone } : s,
    )
    // En yüksek tamamlanan ağırlığı (veya mevcut setin ağırlığını) ana ağırlığa senkronla
    const doneWeights = nextSets.filter((s) => s.done).map((s) => Number(s.weight) || 0)
    const primaryWeight = markingDone
      ? Math.max(Number(target.weight) || 0, ...doneWeights)
      : doneWeights.length
        ? Math.max(...doneWeights)
        : Number(ex.weight) || 0

    commitSets(nextSets, primaryWeight)

    if (markingDone) {
      startRestTimer(restSeconds, ex.name)
      const nextUndone = nextSets.findIndex((s, i) => i > idx && !s.done)
      const anyUndone = nextSets.findIndex((s) => !s.done)
      if (nextUndone >= 0) {
        setActiveIdx(nextUndone)
      } else if (anyUndone >= 0) {
        setActiveIdx(anyUndone)
      } else {
        setExpanded(false)
      }
    } else {
      setActiveIdx(idx)
      setExpanded(true)
    }
  }

  const addSet = () => {
    const template = sets[sets.length - 1] || {
      weight: Number(ex.weight) || 0,
      reps: 10,
      done: false,
    }
    const nextSets = [...sets, { weight: template.weight, reps: template.reps, done: false }]
    commitSets(nextSets)
    setActiveIdx(nextSets.length - 1)
    setExpanded(true)
  }

  const step = getWeightStep(currentSet.weight)

  return (
    <div
      className="card p-4 space-y-4"
      style={allDone ? { borderColor: 'var(--accent)' } : undefined}
    >
      {/* Üst başlık */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-left min-w-0 flex-1"
        >
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-base leading-snug">{ex.name}</h3>
            {allDone && (
              <span
                className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                <CheckIcon size={13} strokeWidth={3} />
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted">
            {ex.sets && <span>{ex.sets}</span>}
            {ex.rest && (
              <span className="inline-flex items-center gap-1">
                <TimerIcon size={12} /> {restSeconds}s
              </span>
            )}
            <span className="tabular-nums font-medium" style={{ color: allDone ? 'var(--accent)' : 'var(--text-muted)' }}>
              {completedCount}/{sets.length} set
            </span>
          </div>
          {lastData && (
            <div className="text-xs text-muted mt-1 tabular-nums">
              Son: <strong className="font-semibold text-[var(--text)]">{lastData.weight} kg × {lastData.reps}</strong>
              {' '}({formatDateTR(lastData.date, { short: true })})
            </div>
          )}
          {ex.tactic && (
            <div className="text-xs text-muted mt-1">Not: {ex.tactic}</div>
          )}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn-icon"
            aria-label="Hareketi düzenle"
          >
            <EditIcon size={18} />
          </button>
          <button
            type="button"
            onClick={() => deleteExercise(dKey, ex.id)}
            className="btn-icon"
            aria-label="Hareketi sil"
          >
            <TrashIcon size={18} />
          </button>
        </div>
      </div>

      {/* Set seçici haplar */}
      <div className="flex flex-wrap gap-2">
        {sets.map((s, idx) => {
          const isSelected = expanded && idx === activeIdx
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setActiveIdx(idx)
                setExpanded(true)
              }}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 border transition-colors"
              style={{
                background: s.done
                  ? 'var(--accent-soft)'
                  : isSelected
                    ? 'var(--surface-2)'
                    : 'transparent',
                borderColor: isSelected || s.done ? 'var(--accent)' : 'var(--border)',
                color: s.done ? 'var(--accent)' : 'var(--text)',
              }}
            >
              {s.done && <CheckIcon size={13} strokeWidth={2.5} />}
              <span>S{idx + 1}</span>
              <span className="text-muted">
                {s.weight}×{s.reps}
              </span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={addSet}
          className="min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 border border-dashed text-muted"
          style={{ borderColor: 'var(--border)' }}
        >
          <PlusIcon size={14} /> Set
        </button>
      </div>

      {/* Tek elle büyük kontrol alanı */}
      {expanded && currentSet && (
        <div className="space-y-3 pt-1">
          {/* Ağırlık +/- */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted px-1">
              <span>Set {activeIdx + 1} · Ağırlık (kg)</span>
              <span className="tabular-nums">±{step} kg</span>
            </div>
            <div className="grid grid-cols-[56px_1fr_56px] gap-2">
              <button
                type="button"
                onClick={() => adjustCurrent('weight', -step)}
                className="btn-secondary !min-h-[52px] !px-0"
                aria-label="Ağırlığı azalt"
              >
                <MinusIcon size={22} />
              </button>
              <input
                type="number"
                inputMode="decimal"
                step="0.5"
                min="0"
                value={currentSet.weight}
                onChange={(e) => updateCurrentSet('weight', e.target.value)}
                className="input-field !min-h-[52px] text-center text-xl font-bold tabular-nums"
                aria-label="Ağırlık"
              />
              <button
                type="button"
                onClick={() => adjustCurrent('weight', step)}
                className="btn-secondary !min-h-[52px] !px-0"
                aria-label="Ağırlığı artır"
              >
                <PlusIcon size={22} />
              </button>
            </div>
          </div>

          {/* Tekrar +/- */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted px-1">
              <span>Tekrar</span>
              <span>±1</span>
            </div>
            <div className="grid grid-cols-[56px_1fr_56px] gap-2">
              <button
                type="button"
                onClick={() => adjustCurrent('reps', -1)}
                className="btn-secondary !min-h-[52px] !px-0"
                aria-label="Tekrarı azalt"
              >
                <MinusIcon size={22} />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={currentSet.reps}
                onChange={(e) => updateCurrentSet('reps', e.target.value)}
                className="input-field !min-h-[52px] text-center text-xl font-bold tabular-nums"
                aria-label="Tekrar"
              />
              <button
                type="button"
                onClick={() => adjustCurrent('reps', 1)}
                className="btn-secondary !min-h-[52px] !px-0"
                aria-label="Tekrarı artır"
              >
                <PlusIcon size={22} />
              </button>
            </div>
          </div>

          {/* Tek dokunuşla set tamamla */}
          <button
            type="button"
            onClick={() => toggleSetDone(activeIdx)}
            className={currentSet.done ? 'btn-secondary w-full !min-h-[52px] font-semibold' : 'btn-primary w-full !min-h-[52px] text-base font-bold'}
          >
            {currentSet.done ? (
              <>Set {activeIdx + 1} Geri Al</>
            ) : (
              <>
                <CheckIcon size={20} strokeWidth={2.5} />
                Set {activeIdx + 1} Tamamlandı · {restSeconds}s Dinlen
              </>
            )}
          </button>
        </div>
      )}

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

  const summary = useMemo(() => {
    if (!day?.exercises?.length) return { totalSets: 0, doneSets: 0, volume: 0 }
    let totalSets = 0
    let doneSets = 0
    let volume = 0
    day.exercises.forEach((ex) => {
      if (Array.isArray(ex.setLogs) && ex.setLogs.length) {
        totalSets += ex.setLogs.length
        doneSets += ex.setLogs.filter((s) => s.done).length
      } else {
        totalSets += parseSetsSpec(ex.sets).sets
      }
      volume += Number(ex.weight) || 0
    })
    return { totalSets, doneSets, volume }
  }, [day])

  const pct = summary.totalSets
    ? Math.round((summary.doneSets / summary.totalSets) * 100)
    : 0

  if (!day) {
    return (
      <div className="card p-8 text-center space-y-4">
        <div className="text-lg font-bold">Bugün için program yok</div>
        <p className="text-sm text-muted">
          {formatDateTR(dKey, { withDay: true })} gününe antrenman ekleyerek başla.
        </p>
        <button type="button" onClick={onChangeProgram} className="btn-primary w-full">
          <PlusIcon size={20} />
          Program Seç / Ekle
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Program başlık kartı */}
      <div className="card p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold leading-tight truncate">{day.program}</h1>
            <p className="text-xs text-muted mt-1 tabular-nums">
              {day.exercises.length} hareket · {summary.doneSets}/{summary.totalSets} set ·{' '}
              {summary.volume.toFixed(1)} kg
            </p>
          </div>
          <button
            type="button"
            onClick={onChangeProgram}
            className="btn-secondary !min-h-[42px] !px-3 text-xs shrink-0"
          >
            Değiştir
          </button>
        </div>

        {/* İlerleme çubuğu */}
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${pct}%`, background: 'var(--accent)' }}
          />
        </div>

        <button
          type="button"
          onClick={() => toggleDayCompleted(dKey)}
          className={day.completed ? 'btn-secondary w-full !min-h-[48px]' : 'btn-primary w-full !min-h-[48px]'}
          style={
            day.completed
              ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
              : undefined
          }
        >
          <CheckIcon size={18} strokeWidth={2.5} />
          {day.completed ? 'Antrenman Tamamlandı' : 'Antrenmanı Tamamla'}
        </button>
      </div>

      {/* Hareket listesi */}
      {day.exercises.length === 0 ? (
        <div className="card p-6 text-center text-sm text-muted">
          Henüz hareket yok. Aşağıdan hareket ekle.
        </div>
      ) : (
        <div className="space-y-4">
          {day.exercises.map((ex) => (
            <ExerciseLoggerCard key={`${dKey}-${ex.id}`} dKey={dKey} ex={ex} />
          ))}
        </div>
      )}

      {/* Hareket ekle */}
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="btn-secondary w-full !min-h-[52px] font-semibold"
      >
        <PlusIcon size={20} />
        Hareket Ekle
      </button>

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
