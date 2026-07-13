// CSV, PNG ve JSON dışa/içe aktarma yardımcıları
import { setLastBackupDate } from './storage'

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Veriyi düz CSV satırlarına çevir
export function dataToCSV(data) {
  const rows = [['Tarih', 'Program', 'Tamamlandı', 'Hareket', 'Set', 'Ağırlık (kg)', 'Dinlenme', 'Taktik']]
  Object.entries(data)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .forEach(([date, day]) => {
      if (!day.exercises || day.exercises.length === 0) {
        rows.push([date, day.program, day.completed ? 'Evet' : 'Hayır', '', '', '', '', ''])
        return
      }
      day.exercises.forEach((ex) => {
        rows.push([
          date,
          day.program,
          day.completed ? 'Evet' : 'Hayır',
          ex.name,
          ex.sets || '',
          ex.weight ?? '',
          ex.rest || '',
          ex.tactic || '',
        ])
      })
    })
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? '')
          return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
        })
        .join(';'),
    )
    .join('\n')
}

export function exportCSV(data, filename = 'fittrack-veriler.csv') {
  const csv = '\uFEFF' + dataToCSV(data) // BOM -> Excel Türkçe karakter
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename)
}

// Bir kapsayıcı içindeki ilk SVG'yi PNG olarak indir
export function exportSvgAsPng(container, filename = 'grafik.png', bg = '#0a0e27') {
  if (!container) return
  const svg = container.querySelector('svg')
  if (!svg) return

  const clone = svg.cloneNode(true)
  const rect = svg.getBoundingClientRect()
  const width = rect.width || 800
  const height = rect.height || 400
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', width)
  clone.setAttribute('height', height)

  const svgString = new XMLSerializer().serializeToString(clone)
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  const img = new Image()
  img.onload = () => {
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width = width * scale
    canvas.height = height * scale
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)
    URL.revokeObjectURL(url)
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, filename)
    }, 'image/png')
  }
  img.onerror = () => URL.revokeObjectURL(url)
  img.src = url
}

// --- JSON Yedekleme ---

/**
 * Tüm antrenman verisini .json dosyası olarak indirir.
 * Telefon değişirse veya localStorage temizlenirse bu dosyadan geri yükleyebilirsin.
 */
export function exportJSON(data) {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    data,
  }
  const json = JSON.stringify(payload, null, 2)
  const filename = `fittrack-yedek-${new Date().toISOString().slice(0, 10)}.json`
  downloadBlob(new Blob([json], { type: 'application/json;charset=utf-8' }), filename)
  setLastBackupDate()
}

/**
 * Kullanıcının seçtiği .json dosyasını okur, doğrular ve veriyi döner.
 * @param {File} file
 * @returns {Promise<object>} — fittrack_data_v2 formatında veri objesi
 */
export function importJSON(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.name.endsWith('.json')) {
      reject(new Error('Lütfen .json uzantılı bir dosya seçin.'))
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result)
        // Hem düz veri hem de sarmalı format destekleniyor
        const raw = parsed.data ?? parsed
        if (typeof raw !== 'object' || Array.isArray(raw)) {
          reject(new Error('Dosya geçerli bir FitTrack yedeği değil.'))
          return
        }
        resolve(raw)
      } catch {
        reject(new Error('JSON dosyası okunamadı veya bozuk.'))
      }
    }
    reader.onerror = () => reject(new Error('Dosya okuma hatası.'))
    reader.readAsText(file, 'utf-8')
  })
}

