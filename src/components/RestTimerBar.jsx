import { useApp } from '../context/AppContext'
import { formatTimer } from '../utils/helpers'
import { CloseIcon, TimerIcon } from './Icons'

export default function RestTimerBar() {
  const { restTimer, adjustRestTimer, stopRestTimer } = useApp()

  if (!restTimer.active && !restTimer.finished) return null

  const pct = restTimer.totalSeconds
    ? Math.max(0, Math.min(100, (restTimer.secondsLeft / restTimer.totalSeconds) * 100))
    : 0

  return (
    <div
      className="fixed left-0 right-0 z-30 px-3"
      style={{ bottom: 'calc(76px + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="max-w-2xl mx-auto rounded-2xl border shadow-lg px-4 py-3 space-y-2.5"
        style={{
          background: 'var(--surface-2)',
          borderColor: restTimer.finished ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <TimerIcon size={20} />
            </span>
            <div className="min-w-0">
              <div className="text-xs text-muted truncate">
                {restTimer.finished ? 'Süre doldu! Sıradaki sete geç' : restTimer.label}
              </div>
              <div
                className="text-2xl font-extrabold tabular-nums leading-tight"
                style={{ color: restTimer.finished ? 'var(--accent)' : 'var(--text)' }}
              >
                {restTimer.finished ? '0:00' : formatTimer(restTimer.secondsLeft)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!restTimer.finished && (
              <>
                <button
                  type="button"
                  onClick={() => adjustRestTimer(-15)}
                  className="btn-secondary !min-h-[42px] !px-3 text-sm font-semibold tabular-nums"
                >
                  -15s
                </button>
                <button
                  type="button"
                  onClick={() => adjustRestTimer(15)}
                  className="btn-secondary !min-h-[42px] !px-3 text-sm font-semibold tabular-nums"
                >
                  +15s
                </button>
              </>
            )}
            <button
              type="button"
              onClick={stopRestTimer}
              className={restTimer.finished ? 'btn-primary !min-h-[42px] !px-4 text-sm' : 'btn-icon !min-h-[42px] !min-w-[42px]'}
              aria-label="Sayacı kapat"
            >
              {restTimer.finished ? 'Tamam' : <CloseIcon size={18} />}
            </button>
          </div>
        </div>

        {/* İlerleme çubuğu */}
        <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: restTimer.finished ? '100%' : `${pct}%`,
              background: 'var(--accent)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
