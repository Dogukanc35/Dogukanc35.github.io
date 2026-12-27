// Sade düz dairesel ilerleme göstergesi (glow ve 3D efekti yok)
export default function CircularProgress({
  percent = 0,
  size = 190,
  stroke = 14,
  label = 'Tamamlandı',
  centerSub,
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-4xl font-extrabold tabular-nums leading-none">
          %{Math.round(clamped)}
        </div>
        <div className="text-sm text-muted mt-1.5">{label}</div>
        {centerSub && <div className="text-xs text-muted mt-0.5 tabular-nums">{centerSub}</div>}
      </div>
    </div>
  )
}
