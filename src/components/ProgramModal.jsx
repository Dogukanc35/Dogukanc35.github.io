import { useState } from 'react'
import Modal from './Modal'
import { useApp } from '../context/AppContext'
import { PROGRAM_NAMES, PROGRAM_TEMPLATES } from '../data/demoData'
import { formatDateTR } from '../utils/helpers'
import { TrashIcon } from './Icons'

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
    setDayProgram(dKey, name, false)
    setCustom('')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Program Seç · ${formatDateTR(dKey, { short: true })}`}
      maxWidth="max-w-lg"
    >
      <p className="text-sm text-muted mb-4">
        Hazır bir program seç veya kendi program adını oluştur.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PROGRAM_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => choose(name)}
            className="card-muted p-4 text-left transition-colors active:opacity-80 hover:border-[var(--accent)]"
          >
            <div className="font-semibold text-base">{name}</div>
            <div className="text-xs text-muted mt-1">
              {PROGRAM_TEMPLATES[name].length} hareket
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={addCustom} className="mt-5 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
        <label className="block text-sm font-medium mb-2 text-muted">Özel program adı</label>
        <div className="flex gap-2">
          <input
            className="input-field"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Örn: Full Body, Push Day..."
          />
          <button type="submit" className="btn-primary shrink-0">
            Oluştur
          </button>
        </div>
      </form>

      {hasDay && (
        <button
          type="button"
          onClick={() => {
            deleteDay(dKey)
            onClose()
          }}
          className="btn-secondary w-full mt-4"
        >
          <TrashIcon size={18} />
          Bu günün programını sil
        </button>
      )}
    </Modal>
  )
}
