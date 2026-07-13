import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import {
  loadData,
  saveData,
  loadTheme,
  saveTheme,
  resetToDemo as resetToDemoStorage,
} from '../utils/storage'
import { instantiateProgram } from '../data/demoData'
import { todayKey } from '../utils/helpers'


const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [data, setData] = useState(() => loadData())
  const [theme, setTheme] = useState(() => loadTheme())
  const [quotaWarning, setQuotaWarning] = useState(false)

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

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  // --- Gün / program işlemleri ---

  // Bir güne program ata (varsa hareketleri şablondan doldur)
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
          program: programName,
          completed: existing?.completed ?? false,
          exercises,
        },
      }
    })
  }, [])

  const toggleDayCompleted = useCallback((dKey) => {
    setData((prev) => {
      const day = prev[dKey]
      if (!day) return prev
      return { ...prev, [dKey]: { ...day, completed: !day.completed } }
    })
  }, [])

  const deleteDay = useCallback((dKey) => {
    setData((prev) => {
      const next = { ...prev }
      delete next[dKey]
      return next
    })
  }, [])

  // --- Hareket işlemleri ---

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

  // Hareketi güncelle; ağırlık değişirse history'e bugünün kaydını ekle/güncelle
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

  const deleteExercise = useCallback((dKey, exId) => {
    setData((prev) => {
      const day = prev[dKey]
      if (!day) return prev
      return {
        ...prev,
        [dKey]: { ...day, exercises: day.exercises.filter((ex) => ex.id !== exId) },
      }
    })
  }, [])

  const resetData = useCallback(() => {
    const demo = resetToDemoStorage()
    setData(demo)
  }, [])

  const clearAllData = useCallback(() => {
    setData({})
  }, [])

  // JSON dosyasından geri yükleme (merge veya replace)
  const importData = useCallback((incoming, mode = 'replace') => {
    setData((prev) => {
      if (mode === 'merge') {
        // Gelen veri mevcut verinin üzerine eklenir, çakışmada gelen kazanır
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
      toggleDayCompleted,
      deleteDay,
      addExercise,
      updateExercise,
      deleteExercise,
      resetData,
      clearAllData,
      importData,
      quotaWarning,
      dismissQuotaWarning,
      today: todayKey(),
    }),
    [
      data,
      theme,
      toggleTheme,
      setDayProgram,
      toggleDayCompleted,
      deleteDay,
      addExercise,
      updateExercise,
      deleteExercise,
      resetData,
      clearAllData,
      importData,
      quotaWarning,
      dismissQuotaWarning,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
