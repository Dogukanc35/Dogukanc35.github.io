// localStorage sarmalayıcı
import { generateDemoData } from '../data/demoData'

// v2: artık ilk açılışta demo veri tohumlanmıyor; temiz başlanıyor.
const DATA_KEY = 'fittrack_data_v2'
const THEME_KEY = 'fittrack_theme_v1'
const BACKUP_META_KEY = 'fittrack_last_backup'

export function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (!raw) return {}
    return JSON.parse(raw)
  } catch (e) {
    console.error('Veri okunamadı, boş başlanıyor', e)
    // Bozuk veriyi temizle
    try { localStorage.removeItem(DATA_KEY) } catch (_) {}
    return {}
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
  } catch (e) {
    if (e instanceof DOMException && (
      e.code === 22 ||
      e.code === 1014 ||
      e.name === 'QuotaExceededError' ||
      e.name === 'NS_ERROR_DOM_QUOTA_REACHED'
    )) {
      console.error('localStorage dolu! Veriler kaydedilemedi.', e)
      // Kullanıcıya nazikçe bildir (alert yerine event at)
      window.dispatchEvent(new CustomEvent('fittrack:quota-exceeded'))
    } else {
      console.error('Veri kaydedilemedi', e)
    }
  }
}

export function clearData() {
  localStorage.removeItem(DATA_KEY)
}

export function resetToDemo() {
  const demo = generateDemoData()
  saveData(demo)
  return demo
}

export function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark'
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme)
}

// --- Veri boyutu ---
export function getDataSizeKB() {
  try {
    const raw = localStorage.getItem(DATA_KEY) || ''
    return Math.round((raw.length * 2) / 1024 * 10) / 10 // UTF-16 yaklaşımı
  } catch {
    return 0
  }
}

// --- JSON Yedek tarihi ---
export function getLastBackupDate() {
  return localStorage.getItem(BACKUP_META_KEY) || null
}

export function setLastBackupDate() {
  localStorage.setItem(BACKUP_META_KEY, new Date().toISOString())
}

