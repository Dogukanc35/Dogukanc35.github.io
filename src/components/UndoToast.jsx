import { useApp } from '../context/AppContext'
import { UndoIcon } from './Icons'

export default function UndoToast() {
  const { undoState, undo, restTimer } = useApp()

  if (!undoState) return null

  const timerVisible = restTimer.active || restTimer.finished

  return (
    <div
      className="fixed left-0 right-0 z-50 px-3"
      style={{
        bottom: timerVisible
          ? 'calc(160px + env(safe-area-inset-bottom, 0px))'
          : 'calc(78px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div
        role="status"
        className="max-w-2xl mx-auto rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 shadow-lg"
        style={{
          background: 'var(--surface-2)',
          borderColor: 'var(--border)',
        }}
      >
        <span className="text-sm font-medium truncate">{undoState.message}</span>
        <button
          type="button"
          onClick={undo}
          className="btn-primary !min-h-[40px] !px-4 text-sm shrink-0"
        >
          <UndoIcon size={16} />
          Geri Al
        </button>
      </div>
    </div>
  )
}
