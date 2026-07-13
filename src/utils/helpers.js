// Tarih ve istatistik yardımcı fonksiyonları

export const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
]

export const TR_DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
export const TR_DAYS_LONG = [
  'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar',
]

// "YYYY-MM-DD" anahtarı üret (yerel saat)
export function dateKey(date) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayKey() {
  return dateKey(new Date())
}

// n gün önce/sonra anahtar
export function shiftDayKey(baseKey, deltaDays) {
  const d = new Date(baseKey + 'T00:00:00')
  d.setDate(d.getDate() + deltaDays)
  return dateKey(d)
}

// Pazartesi = haftanın ilk günü olacak şekilde dizinleme
export function weekdayIndex(date) {
  const d = date instanceof Date ? date : new Date(date + 'T00:00:00')
  return (d.getDay() + 6) % 7 // 0 = Pazartesi
}

export function formatDateTR(key, opts = {}) {
  const d = new Date(key + 'T00:00:00')
  const day = d.getDate()
  const month = TR_MONTHS[d.getMonth()]
  if (opts.short) return `${day} ${month.slice(0, 3)}`
  if (opts.withDay) return `${day} ${month} ${TR_DAYS_LONG[weekdayIndex(d)]}`
  return `${day} ${month} ${d.getFullYear()}`
}

// Bu haftanın anahtarları (Pzt-Paz)
export function currentWeekKeys(refKey = todayKey()) {
  const d = new Date(refKey + 'T00:00:00')
  const offset = weekdayIndex(d)
  const monday = new Date(d)
  monday.setDate(d.getDate() - offset)
  const keys = []
  for (let i = 0; i < 7; i++) {
    keys.push(shiftDayKey(dateKey(monday), i))
  }
  return keys
}

// Son N gün anahtarları (en eski -> en yeni)
export function lastNDaysKeys(n, refKey = todayKey()) {
  const keys = []
  for (let i = n - 1; i >= 0; i--) {
    keys.push(shiftDayKey(refKey, -i))
  }
  return keys
}

// İki anahtar arası gün farkı
export function daysBetween(aKey, bKey) {
  const a = new Date(aKey + 'T00:00:00')
  const b = new Date(bKey + 'T00:00:00')
  return Math.round((b - a) / 86400000)
}

// Lineer regresyon (basit en küçük kareler) -> { slope, intercept, predict }
export function linearRegression(points) {
  const n = points.length
  if (n < 2) return null
  let sx = 0, sy = 0, sxy = 0, sxx = 0
  points.forEach((p, i) => {
    sx += i
    sy += p
    sxy += i * p
    sxx += i * i
  })
  const denom = n * sxx - sx * sx
  if (denom === 0) return null
  const slope = (n * sxy - sx * sy) / denom
  const intercept = (sy - slope * sx) / n
  return {
    slope,
    intercept,
    predict: (x) => slope * x + intercept,
  }
}

// Ağırlığa göre renk (koyu = ağır)
export function weightToColor(weight, min, max) {
  if (max === min) return '#667eea'
  const t = (weight - min) / (max - min) // 0..1
  // hafif (mavi-mor) -> ağır (pembe-kırmızı)
  const stops = [
    [102, 126, 234], // #667eea
    [118, 75, 162], // #764ba2
    [255, 0, 110], // #ff006e
  ]
  const seg = t * (stops.length - 1)
  const i = Math.min(Math.floor(seg), stops.length - 2)
  const f = seg - i
  const c = stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f))
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
}

export function uid() {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000)
}
