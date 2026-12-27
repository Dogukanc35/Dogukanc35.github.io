import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { exportCSV, exportJSON, importJSON } from '../utils/export'
import { getDataSizeKB, getLastBackupDate } from '../utils/storage'
import Modal from '../components/Modal'

function DataSizeBar({ sizeKB }) {
  const pct = Math.min((sizeKB / 500) * 100, 100)
  return (
    <div className="mt-3">
      <div className="flex justify-between text-xs text-muted mb-1.5 tabular-nums">
        <span>Kullanılan alan</span>
        <span>{sizeKB} KB / ~500 KB</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
        <div
          className="h-full transition-all duration-200"
          style={{ width: `${pct}%`, background: 'var(--accent)' }}
        />
      </div>
    </div>
  )
}

export default function Settings() {
  const {
    data,
    theme,
    setTheme,
    resetData,
    clearAllData,
    importData,
    quotaWarning,
    dismissQuotaWarning,
  } = useApp()

  const [confirm, setConfirm] = useState(null) // 'reset' | 'clear' | null
  const [importMode, setImportMode] = useState('replace')
  const [importError, setImportError] = useState(null)
  const [importSuccess, setImportSuccess] = useState(false)
  const [sizeKB, setSizeKB] = useState(() => getDataSizeKB())
  const [lastBackup, setLastBackup] = useState(() => getLastBackupDate())
  const fileRef = useRef(null)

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
        setTimeout(() => setImportSuccess(false), 3500)
      })
      .catch((err) => setImportError(err.message))
    e.target.value = ''
  }

  function formatDate(iso) {
    if (!iso) return null
    try {
      return new Date(iso).toLocaleString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Yedekleme, dışa aktarma, tema ve veri yönetimi
      </p>

      {quotaWarning && (
        <div
          className="card p-4 flex items-start justify-between gap-3"
          style={{ borderColor: 'var(--accent)' }}
        >
          <div className="text-sm">
            <div className="font-bold">Depolama Alanı Dolu</div>
            <div className="text-muted mt-0.5">
              Yedek alıp eski kayıtları temizlemeyi dene.
            </div>
          </div>
          <button type="button" onClick={dismissQuotaWarning} className="btn-secondary !min-h-[38px] !px-3 text-xs">
            Kapat
          </button>
        </div>
      )}

      {/* Özet */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          [stats.days, 'Gün'],
          [stats.exercises, 'Hareket'],
          [stats.completed, 'Tamamlanan'],
        ].map(([val, label]) => (
          <div key={label} className="card p-3.5 text-center">
            <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
              {val}
            </div>
            <div className="text-xs text-muted mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Depolama */}
      <div className="card p-4 sm:p-5">
        <div className="font-bold text-sm">Depolama Durumu</div>
        <DataSizeBar sizeKB={sizeKB} />
        {lastBackup && (
          <p className="text-xs text-muted mt-2">Son yedek: {formatDate(lastBackup)}</p>
        )}
      </div>

      {/* JSON Yedekle */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div>
          <div className="font-bold">Yedek Dosyası Dışa Aktar (.json)</div>
          <div className="text-sm text-muted mt-0.5">
            Tüm verilerini dosya olarak indir ve güvenle sakla.
          </div>
        </div>
        <button id="btn-export-json" type="button" onClick={handleExportJSON} className="btn-primary w-full">
          Yedek Al (.json)
        </button>
      </div>

      {/* JSON İçe Aktar */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div>
          <div className="font-bold">Yedekten Geri Yükle (.json)</div>
          <div className="text-sm text-muted mt-0.5">
            Daha önce indirdiğin yedek dosyasını yükle.
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'replace', label: 'Değiştir', desc: 'Mevcut veriyi değiştir' },
            { value: 'merge', label: 'Birleştir', desc: 'Mevcut veriye ekle' },
          ].map((opt) => {
            const active = importMode === opt.value
            return (
              <label
                key={opt.value}
                className="cursor-pointer rounded-xl p-3 border transition-colors"
                style={{
                  background: active ? 'var(--accent-soft)' : 'var(--surface-2)',
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                }}
              >
                <input
                  type="radio"
                  name="importMode"
                  value={opt.value}
                  className="sr-only"
                  checked={active}
                  onChange={() => setImportMode(opt.value)}
                />
                <div className="font-semibold text-sm">{opt.label}</div>
                <div className="text-xs text-muted mt-0.5">{opt.desc}</div>
              </label>
            )
          })}
        </div>

        {importError && (
          <div className="text-sm rounded-xl p-3 border" style={{ borderColor: 'var(--border)' }}>
            {importError}
          </div>
        )}
        {importSuccess && (
          <div className="text-sm rounded-xl p-3 badge-accent font-medium">
            Veriler başarıyla yüklendi.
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
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn-secondary w-full"
        >
          Yedek Dosyası Seç
        </button>
      </div>

      {/* CSV */}
      <div className="card p-4 sm:p-5 flex items-center justify-between gap-4">
        <div>
          <div className="font-bold text-sm">CSV Olarak Dışa Aktar</div>
          <div className="text-xs text-muted mt-0.5">Excel uyumlu tablo</div>
        </div>
        <button id="btn-export-csv" type="button" onClick={() => exportCSV(data)} className="btn-secondary shrink-0">
          CSV İndir
        </button>
      </div>

      {/* Tema */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div className="font-bold text-sm">Tema</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            id="btn-theme-dark"
            type="button"
            onClick={() => setTheme('dark')}
            className="min-h-[46px] rounded-xl font-semibold text-sm border"
            style={
              theme === 'dark'
                ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
                : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }
            }
          >
            Koyu
          </button>
          <button
            id="btn-theme-light"
            type="button"
            onClick={() => setTheme('light')}
            className="min-h-[46px] rounded-xl font-semibold text-sm border"
            style={
              theme === 'light'
                ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
                : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }
            }
          >
            Açık
          </button>
        </div>
      </div>

      {/* Demo & Sil */}
      <div className="card p-4 sm:p-5 space-y-3">
        <button
          id="btn-reset-demo"
          type="button"
          onClick={() => setConfirm('reset')}
          className="btn-secondary w-full"
        >
          Demo Verisine Sıfırla
        </button>
        <button
          id="btn-clear-all"
          type="button"
          onClick={() => setConfirm('clear')}
          className="btn-secondary w-full"
        >
          Tüm Verileri Sil
        </button>
      </div>

      <p className="text-xs text-muted text-center pt-2 pb-4">
        FitTrack · Tüm veriler yalnızca tarayıcında saklanır.
      </p>

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === 'reset' ? 'Demo verisine sıfırla?' : 'Tüm verileri sil?'}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-muted mb-5">
          {confirm === 'reset'
            ? 'Mevcut kayıtların örnek demo verisiyle değiştirilecek. Devam edilsin mi?'
            : 'Tüm antrenman kayıtların silinecek. Sildikten sonra alt çubuktan geri alabilirsin.'}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              if (confirm === 'reset') resetData()
              else clearAllData()
              setConfirm(null)
            }}
            className="btn-primary flex-1"
          >
            Evet, devam et
          </button>
          <button type="button" onClick={() => setConfirm(null)} className="btn-secondary flex-1">
            Vazgeç
          </button>
        </div>
      </Modal>
    </div>
  )
}
