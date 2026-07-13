import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { exportCSV, exportJSON, importJSON } from '../utils/export'
import { getDataSizeKB, getLastBackupDate } from '../utils/storage'
import Modal from '../components/Modal'

function Row({ title, desc, children }) {
  return (
    <div className="glass !rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="font-bold">{title}</div>
        <div className="text-sm opacity-65 mt-0.5">{desc}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

// KB cinsinden veri boyutunu görsel olarak göster (max ~500 KB localStorage)
function DataSizeBar({ sizeKB }) {
  const pct = Math.min((sizeKB / 500) * 100, 100)
  const color = pct > 80 ? '#ff006e' : pct > 50 ? '#f59e0b' : '#667eea'
  return (
    <div className="mt-3">
      <div className="flex justify-between text-xs opacity-60 mb-1">
        <span>Kullanılan alan</span>
        <span>{sizeKB} KB / ~500 KB</span>
      </div>
      <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="h-2 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

export default function Settings() {
  const {
    data, theme, setTheme,
    resetData, clearAllData,
    importData, quotaWarning, dismissQuotaWarning,
  } = useApp()

  const [confirm, setConfirm] = useState(null) // 'reset' | 'clear' | null
  const [importMode, setImportMode] = useState('replace') // 'replace' | 'merge'
  const [importError, setImportError] = useState(null)
  const [importSuccess, setImportSuccess] = useState(false)
  const [sizeKB, setSizeKB] = useState(() => getDataSizeKB())
  const [lastBackup, setLastBackup] = useState(() => getLastBackupDate())
  const fileRef = useRef(null)

  // Veri boyutunu her data değişiminde güncelle
  useEffect(() => {
    setSizeKB(getDataSizeKB())
  }, [data])

  const stats = useMemo(() => {
    const days = Object.keys(data).length
    let exercises = 0
    let completed = 0
    Object.values(data).forEach((d) => {
      exercises += d.exercises?.length || 0
      if (d.completed) completed += 1
    })
    return { days, exercises, completed }
  }, [data])

  function handleExportJSON() {
    exportJSON(data)
    setLastBackup(new Date().toISOString())
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError(null)
    setImportSuccess(false)
    importJSON(file)
      .then((incoming) => {
        importData(incoming, importMode)
        setImportSuccess(true)
        setSizeKB(getDataSizeKB())
        setTimeout(() => setImportSuccess(false), 3000)
      })
      .catch((err) => setImportError(err.message))
    e.target.value = ''
  }

  function formatDate(iso) {
    if (!iso) return null
    try {
      return new Date(iso).toLocaleString('tr-TR', {
        day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black neon-text">Ayarlar</h1>
        <p className="opacity-70 mt-1">Tema, veri yönetimi ve dışa aktarma.</p>
      </div>

      {/* Quota uyarısı */}
      {quotaWarning && (
        <div
          className="glass !rounded-2xl p-4 flex items-start gap-3"
          style={{ border: '1px solid #ff006e' }}
        >
          <span className="text-2xl">⚠️</span>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: '#ff006e' }}>
              Depolama Alanı Dolu!
            </div>
            <div className="text-xs opacity-70 mt-0.5">
              Tarayıcı localStorage'ı doldu. Veriler kaydedilemeyebilir.
              JSON yedek alıp bazı eski verileri temizlemeyi dene.
            </div>
          </div>
          <button onClick={dismissQuotaWarning} className="opacity-50 hover:opacity-100 text-sm">✕</button>
        </div>
      )}

      {/* Özet */}
      <div className="grid grid-cols-3 gap-4">
        {[
          ['📆', stats.days, 'Kayıtlı gün'],
          ['🏋️', stats.exercises, 'Toplam hareket'],
          ['✅', stats.completed, 'Tamamlanan'],
        ].map(([icon, val, label]) => (
          <div key={label} className="glass p-4 text-center">
            <div className="text-xl">{icon}</div>
            <div className="text-2xl font-black neon-text mt-1">{val}</div>
            <div className="text-xs opacity-60">{label}</div>
          </div>
        ))}
      </div>

      {/* Veri boyutu */}
      <div className="glass !rounded-2xl p-5">
        <div className="font-bold">💾 Depolama Durumu</div>
        <DataSizeBar sizeKB={sizeKB} />
        {lastBackup && (
          <p className="text-xs opacity-50 mt-2">Son yedek: {formatDate(lastBackup)}</p>
        )}
      </div>

      {/* Tema */}
      <Row title="🎨 Tema" desc="Koyu (futuristik) veya açık tema arasında geçiş yap.">
        <div className="flex gap-2">
          <button
            id="btn-theme-dark"
            onClick={() => setTheme('dark')}
            className="px-4 py-2 rounded-xl font-semibold transition-all"
            style={
              theme === 'dark'
                ? { background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }
            }
          >
            🌙 Koyu
          </button>
          <button
            id="btn-theme-light"
            onClick={() => setTheme('light')}
            className="px-4 py-2 rounded-xl font-semibold transition-all"
            style={
              theme === 'light'
                ? { background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }
            }
          >
            ☀️ Açık
          </button>
        </div>
      </Row>

      {/* JSON Yedek Al */}
      <Row
        title="🔒 JSON Yedek Al"
        desc="Tüm verini .json dosyası olarak indir. Telefon değişince veya tarayıcı temizlenince geri yükleyebilirsin."
      >
        <button id="btn-export-json" onClick={handleExportJSON} className="btn-neon">
          Yedek Al
        </button>
      </Row>

      {/* JSON'dan Geri Yükle */}
      <div className="glass !rounded-2xl p-5 space-y-4">
        <div>
          <div className="font-bold">📂 JSON'dan Geri Yükle</div>
          <div className="text-sm opacity-65 mt-0.5">
            Daha önce aldığın .json yedeğini yükle. Verilerini bir cihazdan diğerine taşı.
          </div>
        </div>

        {/* Mod seçimi */}
        <div className="flex gap-3 text-sm">
          {[
            { value: 'replace', label: '🔄 Değiştir', desc: 'Mevcut veriyi sil, yedeği yükle' },
            { value: 'merge', label: '➕ Birleştir', desc: 'Mevcut veriyi koru, yedeği ekle' },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex-1 cursor-pointer rounded-xl p-3 transition-all"
              style={
                importMode === opt.value
                  ? {
                      background: 'linear-gradient(135deg,rgba(102,126,234,0.3),rgba(118,75,162,0.3))',
                      border: '1px solid rgba(102,126,234,0.6)',
                    }
                  : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }
              }
            >
              <input
                type="radio"
                name="importMode"
                value={opt.value}
                className="sr-only"
                checked={importMode === opt.value}
                onChange={() => setImportMode(opt.value)}
              />
              <div className="font-semibold">{opt.label}</div>
              <div className="text-xs opacity-60 mt-0.5">{opt.desc}</div>
            </label>
          ))}
        </div>

        {importError && (
          <div
            className="text-sm rounded-xl p-3"
            style={{ background: 'rgba(255,0,110,0.15)', color: '#ff006e' }}
          >
            ❌ {importError}
          </div>
        )}
        {importSuccess && (
          <div
            className="text-sm rounded-xl p-3"
            style={{ background: 'rgba(102,234,102,0.15)', color: '#4ade80' }}
          >
            ✅ Veriler başarıyla yüklendi!
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept=".json"
          className="hidden"
          id="json-file-input"
          onChange={handleFileChange}
        />
        <button
          id="btn-import-json"
          onClick={() => fileRef.current?.click()}
          className="btn-ghost w-full sm:w-auto"
        >
          📁 Dosya Seç
        </button>
      </div>

      {/* CSV indir */}
      <Row title="📥 CSV Olarak Dışa Aktar" desc="Tüm antrenman geçmişini CSV (Excel uyumlu) olarak indir.">
        <button id="btn-export-csv" onClick={() => exportCSV(data)} className="btn-neon">
          CSV İndir
        </button>
      </Row>

      {/* Demoya sıfırla */}
      <Row title="🔄 Demo Verisine Sıfırla" desc="Verileri silip örnek demo programlarıyla baştan başla.">
        <button id="btn-reset-demo" onClick={() => setConfirm('reset')} className="btn-ghost">
          Sıfırla
        </button>
      </Row>

      {/* Tümünü temizle */}
      <Row title="🗑 Tüm Verileri Sil" desc="Bütün kayıtları kalıcı olarak temizle. Bu işlem geri alınamaz.">
        <button
          id="btn-clear-all"
          onClick={() => setConfirm('clear')}
          className="px-5 py-2.5 rounded-xl font-semibold text-white transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg,#ff006e,#764ba2)' }}
        >
          Hepsini Sil
        </button>
      </Row>

      <p className="text-xs opacity-50 text-center pt-4">
        Tüm veriler yalnızca bu tarayıcının localStorage'ında saklanır. Sunucuya hiçbir şey
        gönderilmez. Düzenli JSON yedek almayı unutma! 💾
      </p>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === 'reset' ? 'Demo verisine sıfırla?' : 'Tüm verileri sil?'}
        maxWidth="max-w-md"
      >
        <p className="opacity-80 mb-6">
          {confirm === 'reset'
            ? 'Mevcut tüm kayıtların silinip örnek demo verisiyle değiştirilecek. Emin misin?'
            : 'Tüm antrenman kayıtların kalıcı olarak silinecek. Bu işlem geri alınamaz!'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              if (confirm === 'reset') resetData()
              else clearAllData()
              setConfirm(null)
            }}
            className="btn-neon flex-1"
            style={
              confirm === 'clear'
                ? { background: 'linear-gradient(135deg,#ff006e,#764ba2)' }
                : undefined
            }
          >
            Evet, devam et
          </button>
          <button onClick={() => setConfirm(null)} className="btn-ghost flex-1">
            Vazgeç
          </button>
        </div>
      </Modal>
    </div>
  )
}
