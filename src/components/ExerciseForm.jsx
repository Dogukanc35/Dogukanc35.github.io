import { useState } from 'react'

const EMPTY = { name: '', sets: '', weight: '', rest: '', tactic: '' }

export default function ExerciseForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: initial?.name ?? '',
    sets: initial?.sets ?? '',
    weight: initial?.weight ?? '',
    rest: initial?.rest ?? '',
    tactic: initial?.tactic ?? '',
  }))

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit({ ...form, weight: Number(form.weight) || 0 })
    if (!initial) setForm(EMPTY)
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1.5 text-muted">Hareket Adı *</label>
        <input
          className="input-field"
          value={form.name}
          onChange={set('name')}
          placeholder="Örn: Incline Bench Press"
          autoFocus
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-muted">Set x Tekrar</label>
          <input
            className="input-field"
            value={form.sets}
            onChange={set('sets')}
            placeholder="4x8-12"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-muted">Ağırlık (kg)</label>
          <input
            type="number"
            inputMode="decimal"
            step="0.5"
            min="0"
            className="input-field tabular-nums"
            value={form.weight}
            onChange={set('weight')}
            placeholder="40"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1.5 text-muted">Dinlenme</label>
          <input
            className="input-field"
            value={form.rest}
            onChange={set('rest')}
            placeholder="90s"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5 text-muted">Taktik / Not</label>
          <input
            className="input-field"
            value={form.tactic}
            onChange={set('tactic')}
            placeholder="Sehpa 30-45°"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">
          {initial ? 'Güncelle' : 'Ekle'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            İptal
          </button>
        )}
      </div>
    </form>
  )
}
