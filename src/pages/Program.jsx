import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { PROGRAM_NAMES, PROGRAM_TEMPLATES } from '../data/demoData'
import { formatDateTR } from '../utils/helpers'
import Calendar from '../components/Calendar'
import Modal from '../components/Modal'
import ExerciseForm from '../components/ExerciseForm'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons'

function sortDayKeys(data) {
  return Object.keys(data).sort((a, b) => {
    const oa = data[a]?.order
    const ob = data[b]?.order
    const hasOa = typeof oa === 'number'
    const hasOb = typeof ob === 'number'
    if (hasOa && hasOb && oa !== ob) return oa - ob
    if (hasOa && !hasOb) return -1
    if (!hasOa && hasOb) return 1
    return a > b ? -1 : 1
  })
}

export default function Program() {
  const {
    data,
    today,
    setDayProgram,
    renameDay,
    moveDayDate,
    reorderDays,
    deleteDay,
    addExercise,
    updateExercise,
    reorderExercise,
    deleteExercise,
  } = useApp()
  const navigate = useNavigate()

  const [view, setView] = useState('list') // 'list' | 'calendar'
  const [expandedDay, setExpandedDay] = useState(() => (data[today] ? today : null))
  const [calSelected, setCalSelected] = useState(today)

  // Modal durumları
  const [addDayOpen, setAddDayOpen] = useState(false)
  const [newDayDate, setNewDayDate] = useState(today)
  const [newDayName, setNewDayName] = useState('')
  const [newDayTemplate, setNewDayTemplate] = useState(PROGRAM_NAMES[0])
  const [useTemplate, setUseTemplate] = useState(true)

  const [editDayKey, setEditDayKey] = useState(null)
  const [editDayName, setEditDayName] = useState('')
  const [editDayDate, setEditDayDate] = useState('')
  const [editDayError, setEditDayError] = useState('')

  const [addExDay, setAddExDay] = useState(null)
  const [editEx, setEditEx] = useState(null) // { dKey, ex }

  const dayKeys = useMemo(() => sortDayKeys(data), [data])

  const openAddDay = (dateOverride) => {
    setNewDayDate(dateOverride || today)
    setNewDayName('')
    setNewDayTemplate(PROGRAM_NAMES[0])
    setUseTemplate(true)
    setAddDayOpen(true)
  }

  const submitAddDay = (e) => {
    e.preventDefault()
    if (!newDayDate) return
    const name = useTemplate ? newDayTemplate : newDayName.trim() || 'Özel Antrenman'
    setDayProgram(newDayDate, name, useTemplate)
    setExpandedDay(newDayDate)
    setAddDayOpen(false)
  }

  const openEditDay = (dKey) => {
    setEditDayKey(dKey)
    setEditDayName(data[dKey]?.program || '')
    setEditDayDate(dKey)
    setEditDayError('')
  }

  const submitEditDay = (e) => {
    e.preventDefault()
    if (!editDayKey) return
    const name = editDayName.trim()
    if (!name) return

    let targetKey = editDayKey
    if (editDayDate && editDayDate !== editDayKey) {
      if (data[editDayDate]) {
        setEditDayError('Bu tarihte zaten bir program var.')
        return
      }
      moveDayDate(editDayKey, editDayDate)
      targetKey = editDayDate
    }
    renameDay(targetKey, name)
    setExpandedDay(targetKey)
    setEditDayKey(null)
  }

  const moveDay = (index, delta) => {
    const target = index + delta
    if (target < 0 || target >= dayKeys.length) return
    const next = [...dayKeys]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    reorderDays(next)
  }

  return (
    <div className="space-y-5">
      {/* Başlık + Ekle */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Program</h1>
          <p className="text-sm text-muted mt-0.5">
            Gün ve hareketleri düzenle, sırala
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAddDay(view === 'calendar' ? calSelected : today)}
          className="btn-primary !px-4 shrink-0"
        >
          <PlusIcon size={20} />
          Gün Ekle
        </button>
      </div>

      {/* Görünüm seçici */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <button
          type="button"
          onClick={() => setView('list')}
          className="min-h-[44px] rounded-lg text-sm font-semibold transition-colors"
          style={
            view === 'list'
              ? { background: 'var(--accent)', color: 'var(--accent-text)' }
              : { color: 'var(--text-muted)' }
          }
        >
          Günler ({dayKeys.length})
        </button>
        <button
          type="button"
          onClick={() => setView('calendar')}
          className="min-h-[44px] rounded-lg text-sm font-semibold transition-colors"
          style={
            view === 'calendar'
              ? { background: 'var(--accent)', color: 'var(--accent-text)' }
              : { color: 'var(--text-muted)' }
          }
        >
          Takvim
        </button>
      </div>

      {view === 'calendar' ? (
        <div className="card p-4 sm:p-5 space-y-4">
          <Calendar selected={calSelected} onSelect={setCalSelected} />
          <div className="pt-4 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {formatDateTR(calSelected, { withDay: true })}
              </div>
              <div className="text-xs text-muted truncate">
                {data[calSelected]?.program || 'Program yok'}
              </div>
            </div>
            {data[calSelected] ? (
              <button
                type="button"
                onClick={() => navigate('/', { state: { date: calSelected } })}
                className="btn-primary !min-h-[44px] !px-4 text-sm shrink-0"
              >
                Antrenmana Git
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAddDay(calSelected)}
                className="btn-secondary !min-h-[44px] !px-4 text-sm shrink-0"
              >
                <PlusIcon size={16} />
                Ekle
              </button>
            )}
          </div>
        </div>
      ) : dayKeys.length === 0 ? (
        <div className="card p-8 text-center space-y-4">
          <div className="text-lg font-bold">Henüz program günü yok</div>
          <p className="text-sm text-muted">
            İlk antrenman gününü ekleyerek programını oluştur.
          </p>
          <button type="button" onClick={() => openAddDay(today)} className="btn-primary w-full">
            <PlusIcon size={20} />
            İlk Günü Ekle
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {dayKeys.map((dKey, dayIdx) => {
            const day = data[dKey]
            const isOpen = expandedDay === dKey
            const isToday = dKey === today
            return (
              <div
                key={dKey}
                className="card overflow-hidden"
                style={isToday ? { borderColor: 'var(--accent)' } : undefined}
              >
                {/* Gün başlığı */}
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedDay(isOpen ? null : dKey)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base truncate">{day.program}</span>
                        {day.completed && (
                          <span
                            className="shrink-0 w-5 h-5 rounded-full inline-flex items-center justify-center"
                            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                          >
                            <CheckIcon size={12} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted mt-0.5 tabular-nums">
                        {isToday ? 'Bugün · ' : ''}
                        {formatDateTR(dKey, { withDay: true })} · {day.exercises?.length || 0} hareket
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveDay(dayIdx, -1)}
                        disabled={dayIdx === 0}
                        className="btn-icon"
                        aria-label="Günü yukarı taşı"
                      >
                        <ArrowUpIcon size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDay(dayIdx, 1)}
                        disabled={dayIdx === dayKeys.length - 1}
                        className="btn-icon"
                        aria-label="Günü aşağı taşı"
                      >
                        <ArrowDownIcon size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Gün aksiyonları */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/', { state: { date: dKey } })}
                      className="btn-primary !min-h-[42px] !px-4 text-sm flex-1"
                    >
                      Antrenmanı Aç
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditDay(dKey)}
                      className="btn-icon !min-h-[42px] !min-w-[42px]"
                      aria-label="Günü düzenle"
                    >
                      <EditIcon size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDay(dKey)}
                      className="btn-icon !min-h-[42px] !min-w-[42px]"
                      aria-label="Günü sil"
                    >
                      <TrashIcon size={18} />
                    </button>
                  </div>
                </div>

                {/* Hareketler (açılır) */}
                {isOpen && (
                  <div className="border-t p-4 space-y-2.5" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
                    {(day.exercises || []).length === 0 ? (
                      <p className="text-sm text-muted text-center py-3">
                        Bu günde henüz hareket yok.
                      </p>
                    ) : (
                      day.exercises.map((ex, exIdx) => (
                        <div key={ex.id} className="card-muted p-3 space-y-2.5">
                          <div className="min-w-0">
                            <div className="font-semibold text-sm leading-snug">{ex.name}</div>
                            <div className="text-xs text-muted tabular-nums mt-0.5">
                              {[ex.sets, ex.weight ? `${ex.weight} kg` : null, ex.rest]
                                .filter(Boolean)
                                .join(' · ')}
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => reorderExercise(dKey, exIdx, exIdx - 1)}
                              disabled={exIdx === 0}
                              className="btn-icon !min-w-[42px] !min-h-[42px]"
                              aria-label="Hareketi yukarı taşı"
                            >
                              <ArrowUpIcon size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => reorderExercise(dKey, exIdx, exIdx + 1)}
                              disabled={exIdx === day.exercises.length - 1}
                              className="btn-icon !min-w-[42px] !min-h-[42px]"
                              aria-label="Hareketi aşağı taşı"
                            >
                              <ArrowDownIcon size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditEx({ dKey, ex })}
                              className="btn-icon !min-w-[42px] !min-h-[42px]"
                              aria-label="Hareketi düzenle"
                            >
                              <EditIcon size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteExercise(dKey, ex.id)}
                              className="btn-icon !min-w-[42px] !min-h-[42px]"
                              aria-label="Hareketi sil"
                            >
                              <TrashIcon size={17} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}

                    <button
                      type="button"
                      onClick={() => setAddExDay(dKey)}
                      className="btn-secondary w-full !min-h-[44px] text-sm"
                    >
                      <PlusIcon size={18} />
                      Hareket Ekle
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Yeni Gün Modal */}
      <Modal open={addDayOpen} onClose={() => setAddDayOpen(false)} title="Gün Ekle">
        <form onSubmit={submitAddDay} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-muted">Tarih</label>
            <input
              type="date"
              className="input-field"
              value={newDayDate}
              onChange={(e) => setNewDayDate(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setUseTemplate(true)}
              className="min-h-[46px] rounded-xl text-sm font-semibold border"
              style={
                useTemplate
                  ? { background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                  : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-muted)' }
              }
            >
              Hazır Şablon
            </button>
            <button
              type="button"
              onClick={() => setUseTemplate(false)}
              className="min-h-[46px] rounded-xl text-sm font-semibold border"
              style={
                !useTemplate
                  ? { background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }
                  : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-muted)' }
              }
            >
              Özel Program
            </button>
          </div>

          {useTemplate ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PROGRAM_NAMES.map((name) => {
                const active = newDayTemplate === name
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setNewDayTemplate(name)}
                    className="p-3.5 rounded-xl text-left border transition-colors"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--surface-2)',
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                    }}
                  >
                    <div className="font-semibold text-sm">{name}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {PROGRAM_TEMPLATES[name].length} hareket
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1.5 text-muted">Program Adı</label>
              <input
                className="input-field"
                value={newDayName}
                onChange={(e) => setNewDayName(e.target.value)}
                placeholder="Örn: Push Day, Full Body..."
                required
              />
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="submit" className="btn-primary flex-1">
              Kaydet
            </button>
            <button type="button" onClick={() => setAddDayOpen(false)} className="btn-secondary">
              İptal
            </button>
          </div>
        </form>
      </Modal>

      {/* Gün Düzenle Modal */}
      <Modal open={!!editDayKey} onClose={() => setEditDayKey(null)} title="Günü Düzenle">
        <form onSubmit={submitEditDay} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-muted">Program Adı</label>
            <input
              className="input-field"
              value={editDayName}
              onChange={(e) => setEditDayName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-muted">Tarih</label>
            <input
              type="date"
              className="input-field"
              value={editDayDate}
              onChange={(e) => {
                setEditDayDate(e.target.value)
                setEditDayError('')
              }}
              required
            />
          </div>
          {editDayError && (
            <div className="text-sm text-muted p-3 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
              {editDayError}
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <button type="submit" className="btn-primary flex-1">
              Güncelle
            </button>
            <button type="button" onClick={() => setEditDayKey(null)} className="btn-secondary">
              İptal
            </button>
          </div>
        </form>
      </Modal>

      {/* Hareket Ekle Modal */}
      <Modal open={!!addExDay} onClose={() => setAddExDay(null)} title="Yeni Hareket Ekle">
        <ExerciseForm
          onSubmit={(ex) => {
            addExercise(addExDay, ex)
            setAddExDay(null)
          }}
          onCancel={() => setAddExDay(null)}
        />
      </Modal>

      {/* Hareket Düzenle Modal */}
      <Modal open={!!editEx} onClose={() => setEditEx(null)} title="Hareketi Düzenle">
        {editEx && (
          <ExerciseForm
            initial={editEx.ex}
            onSubmit={(patch) => {
              updateExercise(editEx.dKey, editEx.ex.id, patch)
              setEditEx(null)
            }}
            onCancel={() => setEditEx(null)}
          />
        )}
      </Modal>
    </div>
  )
}
