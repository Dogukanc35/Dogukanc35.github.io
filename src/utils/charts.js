// Grafik verisi hazırlama yardımcıları
import { daysBetween, todayKey, shiftDayKey, linearRegression } from './helpers'

// Tüm günlerdeki benzersiz hareket adları
export function getAllExerciseNames(data) {
  const set = new Set()
  Object.values(data).forEach((day) => {
    day.exercises?.forEach((ex) => set.add(ex.name))
  })
  return [...set].sort((a, b) => a.localeCompare(b, 'tr'))
}

// Bir hareketin tüm geçmişini birleştir (tarihe göre dedupe, en güncel ağırlık)
export function getExerciseHistory(data, name) {
  const byDate = new Map()
  Object.entries(data).forEach(([dKey, day]) => {
    day.exercises?.forEach((ex) => {
      if (ex.name !== name) return
      // hem o günün ağırlığı hem history kayıtları
      ;(ex.history || []).forEach((h) => byDate.set(h.date, h.weight))
      byDate.set(dKey, ex.weight)
    })
  })
  return [...byDate.entries()]
    .map(([date, weight]) => ({ date, weight: Number(weight) || 0 }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
}

// Son N gün filtreli line chart verisi + trend + tahmin
export function buildLineData(data, name, days) {
  const all = getExerciseHistory(data, name)
  const cutoff = shiftDayKey(todayKey(), -(days - 1))
  const filtered = all.filter((p) => p.date >= cutoff)
  const points = filtered.length ? filtered : all.slice(-Math.min(all.length, days))

  // trend (lineer regresyon)
  const weights = points.map((p) => p.weight)
  const reg = linearRegression(weights)

  const series = points.map((p, i) => ({
    date: p.date,
    weight: p.weight,
    trend: reg ? +reg.predict(i).toFixed(2) : p.weight,
  }))

  // sonraki hafta tahmini (son noktadan 7 gün sonra)
  let prediction = null
  if (reg && points.length >= 2) {
    const nextIdx = points.length - 1 + 7
    const predicted = +reg.predict(nextIdx).toFixed(1)
    const lastDate = points[points.length - 1].date
    prediction = {
      date: shiftDayKey(lastDate, 7),
      weight: Math.max(0, predicted),
      slopePerWeek: +(reg.slope * 7).toFixed(2),
    }
  }

  return { series, prediction, count: points.length }
}

// Tüm hareketlerin ortalama ağırlığı (bar chart) — azalan sıralı
export function buildBarData(data) {
  const agg = new Map()
  Object.values(data).forEach((day) => {
    day.exercises?.forEach((ex) => {
      const cur = agg.get(ex.name) || { name: ex.name, sum: 0, count: 0, max: 0, done: 0, total: 0 }
      const w = Number(ex.weight) || 0
      cur.sum += w
      cur.count += 1
      cur.max = Math.max(cur.max, w)
      cur.total += 1
      if (day.completed) cur.done += 1
      agg.set(ex.name, cur)
    })
  })
  return [...agg.values()]
    .map((a) => ({
      name: a.name,
      shortName: a.name.length > 16 ? a.name.slice(0, 15) + '…' : a.name,
      avg: +(a.sum / a.count).toFixed(1),
      max: a.max,
      done: a.done,
      total: a.total,
    }))
    .sort((a, b) => b.avg - a.avg)
}

// Bu ayki tamamlanan antrenman yüzdesi
export function buildMonthlyProgress(data) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const prefix = `${y}-${String(m + 1).padStart(2, '0')}`
  let planned = 0
  let completed = 0
  Object.entries(data).forEach(([dKey, day]) => {
    if (dKey.startsWith(prefix)) {
      planned += 1
      if (day.completed) completed += 1
    }
  })
  const percent = planned ? Math.round((completed / planned) * 100) : 0
  return { completed, planned, percent }
}

// Kişisel rekorlar (PR) — her hareket için en ağır ağırlık + tarihi
export function buildPersonalRecords(data) {
  const names = getAllExerciseNames(data)
  return names
    .map((name) => {
      const hist = getExerciseHistory(data, name)
      if (!hist.length) return null
      let best = hist[0]
      hist.forEach((h) => {
        if (h.weight > best.weight) best = h
      })
      const current = hist[hist.length - 1].weight
      return { name, weight: best.weight, date: best.date, current, isPR: current >= best.weight }
    })
    .filter(Boolean)
    .sort((a, b) => b.weight - a.weight)
}

// Tutarlılık: son 4 haftada haftalık ortalama antrenman günü
export function buildConsistency(data) {
  const weeks = [0, 1, 2, 3].map((wAgo) => {
    let count = 0
    for (let d = 0; d < 7; d++) {
      const key = shiftDayKey(todayKey(), -(wAgo * 7 + d))
      if (data[key]?.completed) count += 1
    }
    return count
  })
  const avg = weeks.reduce((s, c) => s + c, 0) / weeks.length
  // mevcut streak (bugünden geriye kesintisiz tamamlanan günler değil; planlı günler)
  return { weeks: weeks.reverse(), avgPerWeek: +avg.toFixed(1) }
}

// İki hareketi karşılaştır (ortak tarih ekseninde)
export function buildComparison(data, nameA, nameB, days) {
  const a = getExerciseHistory(data, nameA)
  const b = getExerciseHistory(data, nameB)
  const cutoff = shiftDayKey(todayKey(), -(days - 1))
  const mapA = new Map(a.filter((p) => p.date >= cutoff).map((p) => [p.date, p.weight]))
  const mapB = new Map(b.filter((p) => p.date >= cutoff).map((p) => [p.date, p.weight]))
  const dates = [...new Set([...mapA.keys(), ...mapB.keys()])].sort()
  return dates.map((date) => ({
    date,
    a: mapA.get(date) ?? null,
    b: mapB.get(date) ?? null,
  }))
}

export { daysBetween }
