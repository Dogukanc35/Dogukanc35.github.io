import { useState } from 'react'
import Modal from './Modal'
import { useApp } from '../context/AppContext'
import { PROGRAM_NAMES, PROGRAM_TEMPLATES } from '../data/demoData'
import { formatDateTR } from '../utils/helpers'

export default function ProgramModal({ open, onClose, dKey }) {
  const { setDayProgram, deleteDay, data } = useApp()
  const [custom, setCustom] = useState('')
  const hasDay = !!data[dKey]

  const choose = (name) => {
    setDayProgram(dKey, name, true)
    onClose()
  }

  const addCustom = (e) => {
    e.preventDefault()
    const name = custom.trim()
    if (!name) return
    // özel ad için boş hareket listesiyle başlat
    setDayProgram(dKey, name, false)
    setCustom('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Program Seç · ${formatDateTR(dKey, { short: true })}`}
      maxWidth="max-w-xl"
    >
      <p className="text-sm opacity-70 mb-4">
        Hazır bir program seç (örnek hareketlerle gelir) ya da kendi programını oluştur.
      </p>

      <div className="grid sm:grid-cols-2 gap-3">
        {PROGRAM_NAMES.map((name) => (
          <button
            key={name}
            onClick={() => choose(name)}
            className="glass !rounded-xl p-4 text-left hover:scale-[1.03] hover:-translate-y-0.5 transition-all"
          >
            <div className="font-bold mb-1">{name}</div>
            <div className="text-xs opacity-60">
              {PROGRAM_TEMPLATES[name].length} hareket ·{' '}
              {PROGRAM_TEMPLATES[name]
                .slice(0, 2)
                .map((e) => e.name.split(' ')[0])
                .join(', ')}
              …
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={addCustom} className="mt-5 pt-5 border-t border-white/10">
        <label className="block text-sm font-medium mb-2 opacity-80">Özel program adı</label>
        <div className="flex gap-2">
          <input
            className="input-field"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Örn: Full Body, Push Day…"
          />
          <button type="submit" className="btn-neon shrink-0">
            Oluştur
          </button>
        </div>
      </form>

      {hasDay && (
        <button
          onClick={() => {
            deleteDay(dKey)
            onClose()
          }}
          className="btn-ghost w-full mt-4 !text-accent"
          style={{ color: '#ff006e' }}
        >
          🗑 Bu günün programını sil
        </button>
      )}
    </Modal>
  )
}
