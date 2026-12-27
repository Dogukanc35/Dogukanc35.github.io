import { useMemo, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
  Legend,
  LineChart,
} from 'recharts'
import { useApp } from '../context/AppContext'
import CircularProgress from '../components/CircularProgress'
import { formatDateTR, weightToColor } from '../utils/helpers'
import { exportSvgAsPng } from '../utils/export'
import { DownloadIcon } from '../components/Icons'
import {
  getAllExerciseNames,
  buildLineData,
  buildBarData,
  buildMonthlyProgress,
  buildPersonalRecords,
  buildConsistency,
  buildComparison,
} from '../utils/charts'

const RANGES = [
  { label: '7 Gün', value: 7 },
  { label: '30 Gün', value: 30 },
  { label: '90 Gün', value: 90 },
]

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="px-3 py-2 rounded-xl border text-sm"
      style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}
    >
      <div className="font-semibold mb-1">{formatDateTR(label, { short: true })}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 tabular-nums">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted">{p.name}:</span>
          <span className="font-bold">{p.value} kg</span>
        </div>
      ))}
    </div>
  )
}

export default function Charts() {
  const { data } = useApp()
  const names = useMemo(() => getAllExerciseNames(data), [data])
  const [selected, setSelected] = useState(names[0] || '')
  const [range, setRange] = useState(30)
  const [compare, setCompare] = useState(false)
  const [compareWith, setCompareWith] = useState(names[1] || names[0] || '')
  const [showMore, setShowMore] = useState(false)

  const lineRef = useRef(null)
  const exercise = names.includes(selected) ? selected : names[0] || ''

  const lineData = useMemo(
    () => (exercise ? buildLineData(data, exercise, range) : { series: [], prediction: null }),
    [data, exercise, range],
  )
  const barData = useMemo(() => buildBarData(data), [data])
  const monthly = useMemo(() => buildMonthlyProgress(data), [data])
  const prs = useMemo(() => buildPersonalRecords(data), [data])
  const consistency = useMemo(() => buildConsistency(data), [data])
  const comparison = useMemo(
    () => (compare && exercise && compareWith ? buildComparison(data, exercise, compareWith, range) : []),
    [data, compare, exercise, compareWith, range],
  )

  const barMin = barData.length ? Math.min(...barData.map((b) => b.avg)) : 0
  const barMax = barData.length ? Math.max(...barData.map((b) => b.avg)) : 1
  const currentPR = prs.find((p) => p.name === exercise)

  if (names.length === 0) {
    return (
      <div className="card p-8 text-center space-y-2">
        <h1 className="text-xl font-bold">Henüz veri yok</h1>
        <p className="text-sm text-muted">
          Bugün veya Program sekmesinden antrenman eklediğinde ağırlık grafiklerin ve kişisel rekorların burada görünür.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Gelişim</h1>
        <p className="text-sm text-muted mt-0.5">Ağırlık grafiği ve kişisel rekorlar</p>
      </div>

      {/* Kontroller */}
      <div className="card p-4 space-y-3">
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">Hareket seç</label>
          <select
            className="input-field"
            value={exercise}
            onChange={(e) => setSelected(e.target.value)}
          >
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRange(r.value)}
              className="min-h-[44px] rounded-xl text-sm font-semibold border transition-colors"
              style={
                range === r.value
                  ? { background: 'var(--accent)', borderColor: 'var(--accent)', color: 'var(--accent-text)' }
                  : { background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text)' }
              }
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none min-h-[40px]">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.target.checked)}
              className="w-5 h-5"
              style={{ accentColor: 'var(--accent)' }}
            />
            Başka hareketle karşılaştır
          </label>
          <button
            type="button"
            onClick={() => exportSvgAsPng(lineRef.current, `${exercise}-grafik.png`)}
            className="btn-secondary !min-h-[40px] !px-3 text-xs"
          >
            <DownloadIcon size={15} />
            PNG
          </button>
        </div>

        {compare && (
          <select
            className="input-field"
            value={compareWith}
            onChange={(e) => setCompareWith(e.target.value)}
          >
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Ağırlık Grafiği */}
      <div className="card p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold">{exercise}</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {currentPR && (
              <span className="text-xs px-2.5 py-1 rounded-lg badge-accent font-semibold tabular-nums">
                PR: {currentPR.weight} kg ({formatDateTR(currentPR.date, { short: true })})
              </span>
            )}
            {lineData.prediction && (
              <span className="text-xs px-2.5 py-1 rounded-lg border text-muted tabular-nums" style={{ borderColor: 'var(--border)' }}>
                Haftalık:{' '}
                <strong style={{ color: 'var(--text)' }}>
                  {lineData.prediction.slopePerWeek >= 0 ? '+' : ''}
                  {lineData.prediction.slopePerWeek} kg
                </strong>
              </span>
            )}
            {lineData.prediction && (
              <span className="text-xs px-2.5 py-1 rounded-lg border text-muted tabular-nums" style={{ borderColor: 'var(--border)' }}>
                Tahmin: <strong style={{ color: 'var(--text)' }}>{lineData.prediction.weight} kg</strong>
              </span>
            )}
          </div>
        </div>

        <div ref={lineRef} style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            {compare ? (
              <LineChart data={comparison} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,154,171,0.18)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => formatDateTR(d, { short: true })}
                  stroke="#8e9aab"
                  fontSize={11}
                />
                <YAxis stroke="#8e9aab" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="a"
                  name={exercise}
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="b"
                  name={compareWith}
                  stroke="#94a3b8"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  dot={{ r: 3 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            ) : (
              <ComposedChart data={lineData.series} margin={{ top: 10, right: 12, left: -4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,154,171,0.18)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => formatDateTR(d, { short: true })}
                  stroke="#8e9aab"
                  fontSize={11}
                  minTickGap={22}
                />
                <YAxis stroke="#8e9aab" fontSize={11} domain={['auto', 'auto']} unit=" kg" width={54} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="weight"
                  name="Ağırlık"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  fill="rgba(34, 197, 94, 0.14)"
                  dot={{ r: 3.5, fill: '#22c55e', strokeWidth: 0 }}
                  activeDot={{ r: 5.5, fill: '#22c55e' }}
                  isAnimationActive={false}
                />
                <Line
                  type="linear"
                  dataKey="trend"
                  name="Trend"
                  stroke="#8e9aab"
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted">
          {lineData.series?.length || comparison.length || 0} kayıt · kesik çizgi: eğilim (trend)
        </p>
      </div>

      {/* Kişisel Rekorlar */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Kişisel Rekorlar (PR)</h2>
          <span className="text-xs text-muted tabular-nums">{prs.length} hareket</span>
        </div>

        <div className="space-y-2">
          {prs.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelected(p.name)}
              className="w-full card-muted p-3.5 flex items-center justify-between gap-3 text-left transition-colors"
              style={p.name === exercise ? { borderColor: 'var(--accent)' } : undefined}
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{p.name}</div>
                <div className="text-xs text-muted mt-0.5">{formatDateTR(p.date, { short: true })}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold text-base tabular-nums" style={{ color: 'var(--accent)' }}>
                  {p.weight} kg
                </div>
                {p.isPR && <div className="text-[11px] text-muted">Güncel PR</div>}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Ek istatistikler (tüm mevcut grafikler korunur) */}
      <button
        type="button"
        onClick={() => setShowMore((v) => !v)}
        className="btn-secondary w-full"
      >
        {showMore ? 'Detaylı İstatistikleri Gizle' : 'Detaylı İstatistikleri Göster'}
      </button>

      {showMore && (
        <div className="space-y-5">
          {/* Bu ay ilerleme */}
          <div className="card p-5 flex flex-col items-center gap-4">
            <h2 className="text-base font-bold self-start">Bu Ay İlerleme</h2>
            <CircularProgress
              percent={monthly.percent}
              label="Tamamlandı"
              centerSub={`${monthly.completed} / ${monthly.planned} gün`}
            />
            <div className="grid grid-cols-2 gap-3 w-full">
              <div className="card-muted p-3 text-center">
                <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                  {monthly.completed}
                </div>
                <div className="text-xs text-muted">Tamamlanan gün</div>
              </div>
              <div className="card-muted p-3 text-center">
                <div className="text-2xl font-bold tabular-nums">{consistency.avgPerWeek}</div>
                <div className="text-xs text-muted">Gün/hafta (ort.)</div>
              </div>
            </div>
          </div>

          {/* Tutarlılık */}
          <div className="card p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-bold">Son 4 Hafta Tutarlılık</h2>
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <BarChart
                  data={consistency.weeks.map((c, i) => ({
                    hafta: i === 3 ? 'Bu hf' : `${4 - i} hf önce`,
                    gun: c,
                  }))}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,154,171,0.18)" />
                  <XAxis dataKey="hafta" stroke="#8e9aab" fontSize={11} />
                  <YAxis stroke="#8e9aab" fontSize={11} allowDecimals={false} domain={[0, 7]} />
                  <Tooltip
                    cursor={{ fill: 'rgba(142,154,171,0.08)' }}
                    formatter={(v) => [`${v} gün`, 'Antrenman']}
                    contentStyle={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      color: 'var(--text)',
                    }}
                  />
                  <Bar dataKey="gun" fill="#22c55e" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ortalama ağırlık */}
          <div className="card p-4 sm:p-5 space-y-3">
            <h2 className="text-base font-bold">Ortalama Ağırlıklar</h2>
            <div style={{ width: '100%', height: Math.max(260, barData.length * 36) }}>
              <ResponsiveContainer>
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,154,171,0.18)" horizontal={false} />
                  <XAxis type="number" stroke="#8e9aab" fontSize={11} unit=" kg" />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    stroke="#8e9aab"
                    fontSize={11}
                    width={105}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(142,154,171,0.08)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0].payload
                      return (
                        <div
                          className="px-3 py-2 rounded-xl border text-sm"
                          style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}
                        >
                          <div className="font-bold mb-1">{d.name}</div>
                          <div className="tabular-nums">Ortalama: {d.avg} kg</div>
                          <div className="tabular-nums">Maks: {d.max} kg</div>
                          <div className="text-muted tabular-nums">
                            Tamamlanan: {d.done}/{d.total}
                          </div>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="avg" radius={[0, 6, 6, 0]} isAnimationActive={false}>
                    {barData.map((b) => (
                      <Cell key={b.name} fill={weightToColor(b.avg, barMin, barMax)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
