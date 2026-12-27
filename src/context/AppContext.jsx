import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import {
  loadData,
  saveData,
  loadTheme,
  saveTheme,
  resetToDemo as resetToDemoStorage,
} from '../utils/storage'
import { instantiateProgram } from '../data/demoData'
import { parseSetsSpec, todayKey } from '../utils/helpers'

const AppContext = createContext(null)

function playDoneChime() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([150, 80, 150])
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(660, ctx.currentTime)
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.35)
  } catch {
    // Sessizce geç (tarayıcı ses izni yoksa)
  }
}

export function AppProvider({ children }) {
  const [data, setData] = useState(() => loadData())
  const [theme, setTheme] = useState(() => loadTheme())
  const [quotaWarning, setQuotaWarning] = useState(false)

  // Geri alma (Undo) durumu
  const [undoState, setUndoState] = useState(null)
  const undoTimerRef = useRef(null)
  const undoRestoreRef = useRef(null)

  // Dinlenme sayacı durumu (sekmeler arası korunur)
  const [restTimer, setRestTimer] = useState({
    active: false,
    secondsLeft: 0,
    totalSeconds: 0,
    label: '',
    finished: false,
  })
  const timerIntervalRef = useRef(null)

  // localStorage dolu uyarısını dinle
  useEffect(() => {
    const handler = () => setQuotaWarning(true)
    window.addEventListener('fittrack:quota-exceeded', handler)
    return () => window.removeEventListener('fittrack:quota-exceeded', handler)
  }, [])

  const dismissQuotaWarning = useCallback(() => setQuotaWarning(false), [])

  // Veriyi her değişiklikte kaydet
  useEffect(() => {
    saveData(data)
  }, [data])

  // Temayı uygula + kaydet
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.add('light')
      document.body.classList.add('light')
    } else {
      root.classList.remove('light')
      document.body.classList.remove('light')
    }
    saveTheme(theme)
  }, [theme])

  // Zamanlayıcı tick
  useEffect(() => {
    if (!restTimer.active) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
      return
    }
    timerIntervalRef.current = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.active) return prev
        if (prev.secondsLeft <= 1) {
          playDoneChime()
          return { ...prev, active: false, secondsLeft: 0, finished: true }
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 }
      })
    }, 1000)
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
    }
  }, [restTimer.active])

  // Undo temizliği
  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    }
  }, [])

  const pushUndo = useCallback((message, restoreFn) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoRestoreRef.current = restoreFn
    setUndoState({ id: Date.now(), message })
    undoTimerRef.current = setTimeout(() => {
      setUndoState(null)
      undoRestoreRef.current = null
    }, 6000)
  }, [])

  const undo = useCallback(() => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    const fn = undoRestoreRef.current
    undoRestoreRef.current = null
    setUndoState(null)
    if (fn) fn()
  }, [])

  const dismissUndo = useCallback(() => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current)
    undoRestoreRef.current = null
    setUndoState(null)
  }, [])

  // Dinlenme sayacı kontrolleri
  const startRestTimer = useCallback((seconds, label = 'Dinlenme') => {
    const s = Math.max(10, Math.min(600, Math.round(seconds) || 90))
    setRestTimer({
      active: true,
      secondsLeft: s,
      totalSeconds: s,
      label,
      finished: false,
    })
  }, [])

  const adjustRestTimer = useCallback((delta) => {
    setRestTimer((prev) => {
      const next = Math.max(0, prev.secondsLeft + delta)
      if (next === 0) {
        return { ...prev, active: false, secondsLeft: 0, finished: false }
      }
      return {
        ...prev,
        active: true,
        secondsLeft: next,
        totalSeconds: Math.max(prev.totalSeconds, next),
        finished: false,
      }
    })
  }, [])

  const stopRestTimer = useCallback(() => {
    setRestTimer({
      active: false,
      secondsLeft: 0,
      totalSeconds: 0,
      label: '',
      finished: false,
    })
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  // --- Gün / program işlemleri ---

  const setDayProgram = useCallback((dKey, programName, useTemplate = true) => {
    setData((prev) => {
      const existing = prev[dKey]
      const exercises =
        existing && existing.exercises && existing.exercises.length && !useTemplate
          ? existing.exercises
          : instantiateProgram(programName, dKey)
      return {
        ...prev,
        [dKey]: {
          ...(existing || {}),
          program: programName,
          completed: existing?.completed ?? false,
          exercises,
        },
      }
    })
  }, [])

  const renameDay = useCallback((dKey, programName) => {
    const trimmed = programName.trim()
    if (!trimmed) return
    setData((prev) => {
      const day = prev[dKey]
      if (!day) return prev
      return { ...prev, [dKey]: { ...day, program: trimmed } }
    })
  }, [])

  const moveDayDate = useCallback((oldKey, newKey) => {
    if (!oldKey || !newKey || oldKey === newKey) return false
    let moved = false
    setData((prev) => {
      if (!prev[oldKey] || prev[newKey]) return prev
      const next = { ...prev }
      const day = { ...next[oldKey] }
      delete next[oldKey]
      next[newKey] = day
      moved = true
      return next
    })
    return moved
  }, [])

  const reorderDays = useCallback((orderedKeys) => {
    setData((prev) => {
      const next = { ...prev }
      orderedKeys.forEach((k, idx) => {
        if (next[k]) {
          next[k] = { ...next[k], order: idx }
        }
      })
      return next
    })
  }, [])

  const toggleDayCompleted = useCallback((dKey) => {
    setData((prev) => {
      const day = prev[dKey]
      if (!day) return prev
      return { ...prev, [dKey]: { ...day, completed: !day.completed } }
    })
  }, [])

  const deleteDay = useCallback(
    (dKey) => {
      setData((prev) => {
        const snapshot = prev[dKey]
        if (!snapshot) return prev
        const next = { ...prev }
        delete next[dKey]
        pushUndo(`"${snapshot.program}" günü silindi`, () => {
          setData((curr) => ({ ...curr, [dKey]: snapshot }))
        })
        return next
      })
    },
    [pushUndo],
  )

  // --- Hareket işlemleri ---

  const getLastExerciseData = useCallback(
    (name, beforeDateKey) => {
      if (!name) return null
      const target = name.trim().toLowerCase()
      const keys = Object.keys(data)
        .filter((k) => (beforeDateKey ? k < beforeDateKey : true))
        .sort((a, b) => (a > b ? -1 : 1))

      for (const k of keys) {
        const ex = data[k]?.exercises?.find((e) => e.name.trim().toLowerCase() === target)
        if (ex) {
          const parsed = parseSetsSpec(ex.sets)
          const lastLog =
            Array.isArray(ex.setLogs) && ex.setLogs.length
              ? [...ex.setLogs].reverse().find((s) => s.done) || ex.setLogs[ex.setLogs.length - 1]
              : null
          return {
            weight: Number(lastLog?.weight ?? ex.weight) || 0,
            reps: Number(lastLog?.reps ?? parsed.reps) || 10,
            setsCount: parsed.sets,
            date: k,
            setLogs: Array.isArray(ex.setLogs) ? ex.setLogs : null,
          }
        }
      }
      return null
    },
    [data],
  )

  const addExercise = useCallback((dKey, exercise) => {
    setData((prev) => {
      const day = prev[dKey] || { program: 'Özel Antrenman', completed: false, exercises: [] }
      const newEx = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: exercise.name || 'Yeni Hareket',
        sets: exercise.sets || '',
        weight: Number(exercise.weight) || 0,
        rest: exercise.rest || '',
        tactic: exercise.tactic || '',
        history: [{ date: dKey, weight: Number(exercise.weight) || 0 }],
      }
      return {
        ...prev,
        [dKey]: { ...day, exercises: [...day.exercises, newEx] },
      }
    })
  }, [])

  const updateExercise = useCallback((dKey, exId, patch) => {
    setData((prev) => {
      const day = prev[dKey]
      if (!day) return prev
      const exercises = day.exercises.map((ex) => {
        if (ex.id !== exId) return ex
        const updated = { ...ex, ...patch }
        if (patch.weight !== undefined) {
          const w = Number(patch.weight) || 0
          updated.weight = w
          const hist = [...(ex.history || [])]
          const idx = hist.findIndex((h) => h.date === dKey)
          if (idx >= 0) hist[idx] = { date: dKey, weight: w }
          else hist.push({ date: dKey, weight: w })
          hist.sort((a, b) => (a.date < b.date ? -1 : 1))
          updated.history = hist
        }
        return updated
      })
      return { ...prev, [dKey]: { ...day, exercises } }
    })
  }, [])

  const reorderExercise = useCallback((dKey, fromIndex, toIndex) => {
    setData((prev) => {
      const day = prev[dKey]
      if (!day || !day.exercises) return prev
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= day.exercises.length ||
        toIndex >= day.exercises.length ||
        fromIndex === toIndex
      ) {
        return prev
      }
      const nextEx = [...day.exercises]
      const [moved] = nextEx.splice(fromIndex, 1)
      nextEx.splice(toIndex, 0, moved)
      return { ...prev, [dKey]: { ...day, exercises: nextEx } }
    })
  }, [])

  const deleteExercise = useCallback(
    (dKey, exId) => {
      setData((prev) => {
        const day = prev[dKey]
        if (!day) return prev
        const idx = day.exercises.findIndex((ex) => ex.id === exId)
        if (idx < 0) return prev
        const removed = day.exercises[idx]
        const nextExercises = day.exercises.filter((ex) => ex.id !== exId)
        pushUndo(`"${removed.name}" silindi`, () => {
          setData((curr) => {
            const currDay = curr[dKey]
            if (!currDay) return curr
            if (currDay.exercises.some((e) => e.id === removed.id)) return curr
            const list = [...currDay.exercises]
            list.splice(Math.min(idx, list.length), 0, removed)
            return { ...curr, [dKey]: { ...currDay, exercises: list } }
          })
        })
        return {
          ...prev,
          [dKey]: { ...day, exercises: nextExercises },
        }
      })
    },
    [pushUndo],
  )

  const resetData = useCallback(() => {
    const demo = resetToDemoStorage()
    setData(demo)
  }, [])

  const clearAllData = useCallback(() => {
    setData((prev) => {
      const snapshot = prev
      if (Object.keys(snapshot).length > 0) {
        pushUndo('Tüm veriler silindi', () => {
          setData(snapshot)
        })
      }
      return {}
    })
  }, [pushUndo])

  const importData = useCallback((incoming, mode = 'replace') => {
    setData((prev) => {
      if (mode === 'merge') {
        return { ...prev, ...incoming }
      }
      return incoming
    })
  }, [])

  const value = useMemo(
    () => ({
      data,
      theme,
      toggleTheme,
      setTheme,
      setDayProgram,
      renameDay,
      moveDayDate,
      reorderDays,
      toggleDayCompleted,
      deleteDay,
      getLastExerciseData,
      addExercise,
      updateExercise,
      reorderExercise,
      deleteExercise,
      resetData,
      clearAllData,
      importData,
      quotaWarning,
      dismissQuotaWarning,
      undoState,
      undo,
      dismissUndo,
      restTimer,
      startRestTimer,
      adjustRestTimer,
      stopRestTimer,
      today: todayKey(),
    }),
    [
      data,
      theme,
      toggleTheme,
      setDayProgram,
      renameDay,
      moveDayDate,
      reorderDays,
      toggleDayCompleted,
      deleteDay,
      getLastExerciseData,
      addExercise,
      updateExercise,
      reorderExercise,
      deleteExercise,
      resetData,
      clearAllData,
      importData,
      quotaWarning,
      dismissQuotaWarning,
      undoState,
      undo,
      dismissUndo,
      restTimer,
      startRestTimer,
      adjustRestTimer,
      stopRestTimer,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
