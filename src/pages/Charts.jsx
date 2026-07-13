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
  { label: 'Son 7 Gün', value: 7 },
  { label: 'Son 30 Gün', value: 30 },
  { label: 'Son 90 Gün', value: 90 },
]

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-strong px-3 py-2 text-sm">
      <div className="font-bold mb-1">{formatDateTR(label, { short: true })}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          <span className="opacity-70">{p.name}:</span>
          <span className="font-bold">{p.value} kg</span>
        </div>
      ))}
    </div>
  )
}

function SectionTitle({ children, right }) {
  return (
    <div className="flex items-center justify-between mb-4 gap-3">
      <h3 className="text-lg font-bold flex items-center gap-2">{children}</h3>
      {right}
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
      <div className="glass-strong neon-border p-10 text-center">
        <span className="text-5xl">📊</span>
        <h2 className="text-2xl font-bold mt-4 neon-text">Henüz veri yok</h2>
        <p className="opacity-70 mt-2">
          Dashboard’dan bir program ekleyip hareket kaydet, grafikler burada belirsin.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black neon-text">Grafikler & Analiz</h1>
        <p className="opacity-70 mt-1">İlerlemeni görselleştir, hedeflerini takip et.</p>
      </div>

      {/* Kontrol çubuğu */}
      <div className="glass-strong neon-border p-4 sm:p-5 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center flex-1">
          <label className="text-sm font-semibold opacity-80 shrink-0">Hareket:</label>
          <select
            className="input-field sm:max-w-xs"
            value={exercise}
            onChange={(e) => setSelected(e.target.value)}
          >
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={compare}
              onChange={(e) => setCompare(e.target.checked)}
              className="w-4 h-4 accent-pink-500"
            />
            Karşılaştır
          </label>
          {compare && (
            <select
              className="input-field sm:max-w-xs"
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

        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className="px-3 py-2 rounded-xl text-sm font-semibold transition-all"
              style={
                range === r.value
                  ? { background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }
              }
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1) LINE CHART */}
      <div className="glass-strong neon-border p-5 sm:p-6 animate-fade-in" style={{ opacity: 0 }}>
        <SectionTitle
          right={
            <button
              onClick={() => exportSvgAsPng(lineRef.current, `${exercise}-grafik.png`)}
              className="btn-ghost text-sm"
            >
              ⬇ PNG indir
            </button>
          }
        >
          📈 {exercise} — Ağırlık İlerlemesi
        </SectionTitle>

        {lineData.prediction && (
          <div className="flex flex-wrap gap-3 mb-4">
            <span className="text-xs px-3 py-1.5 rounded-lg" style={{ background: 'rgba(102,126,234,0.18)' }}>
              Haftalık değişim:{' '}
              <b style={{ color: lineData.prediction.slopePerWeek >= 0 ? '#27ae60' : '#ff006e' }}>
                {lineData.prediction.slopePerWeek >= 0 ? '+' : ''}
                {lineData.prediction.slopePerWeek} kg
              </b>
            </span>
            <span className="text-xs px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255,0,110,0.18)' }}>
              Gelecek hafta tahmini: <b className="neon-text">{lineData.prediction.weight} kg</b>
            </span>
            {currentPR && (
              <span className="text-xs px-3 py-1.5 rounded-lg" style={{ background: 'rgba(39,174,96,0.18)' }}>
                🏆 Rekor: <b>{currentPR.weight} kg</b> ({formatDateTR(currentPR.date, { short: true })})
              </span>
            )}
          </div>
        )}

        <div ref={lineRef} style={{ width: '100%', height: 340 }}>
          <ResponsiveContainer>
            {compare ? (
              <LineChart data={comparison} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => formatDateTR(d, { short: true })}
                  stroke="rgba(255,255,255,0.5)"
                  fontSize={12}
                />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="a"
                  name={exercise}
                  stroke="#667eea"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  connectNulls
                  animationDuration={900}
                />
                <Line
                  type="monotone"
                  dataKey="b"
                  name={compareWith}
                  stroke="#ff006e"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  connectNulls
                  animationDuration={900}
                />
              </LineChart>
            ) : (
              <ComposedChart data={lineData.series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff006e" stopOpacity={0.55} />
                    <stop offset="50%" stopColor="#764ba2" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#667eea" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="weightStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#667eea" />
                    <stop offset="100%" stopColor="#ff006e" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d) => formatDateTR(d, { short: true })}
                  stroke="rgba(255,255,255,0.5)"
                  fontSize={12}
                  minTickGap={20}
                />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} domain={['auto', 'auto']} unit=" kg" width={55} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="weight"
                  name="Ağırlık"
                  stroke="url(#weightStroke)"
                  strokeWidth={3}
                  fill="url(#weightFill)"
                  dot={{ r: 3, fill: '#ff006e' }}
                  activeDot={{ r: 6 }}
                  animationDuration={1100}
                />
                <Line
                  type="linear"
                  dataKey="trend"
                  name="Trend"
                  stroke="#27ae60"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  dot={false}
                  animationDuration={1100}
                />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
        <p className="text-xs opacity-50 mt-2">
          {lineData.series?.length || comparison.length || 0} kayıt gösteriliyor · yeşil kesik çizgi:
          trend (eğilim)
        </p>
      </div>

      {/* 2) BAR + 3) PROGRESS */}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 glass-strong neon-border p-5 sm:p-6 animate-fade-in" style={{ opacity: 0, animationDelay: '100ms' }}>
          <SectionTitle>📊 Hareketlerin Ortalama Ağırlığı</SectionTitle>
          <div style={{ width: '100%', height: Math.max(280, barData.length * 38) }}>
            <ResponsiveContainer>
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" horizontal={false} />
                <XAxis type="number" stroke="rgba(255,255,255,0.5)" fontSize={12} unit=" kg" />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  stroke="rgba(255,255,255,0.5)"
                  fontSize={11}
                  width={110}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0].payload
                    return (
                      <div className="glass-strong px-3 py-2 text-sm">
                        <div className="font-bold mb-1">{d.name}</div>
                        <div>Ortalama: <b>{d.avg} kg</b></div>
                        <div>Maks: <b>{d.max} kg</b></div>
                        <div className="opacity-70">
                          Tamamlanan: {d.done}/{d.total} antrenman
                        </div>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="avg" radius={[0, 8, 8, 0]} animationDuration={1100}>
                  {barData.map((b) => (
                    <Cell key={b.name} fill={weightToColor(b.avg, barMin, barMax)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs opacity-50 mt-2">Ağırlığa göre azalan sıralı · koyu/pembe = daha ağır</p>
        </div>

        <div className="lg:col-span-2 glass-strong neon-border p-5 sm:p-6 flex flex-col items-center justify-center animate-fade-in" style={{ opacity: 0, animationDelay: '200ms' }}>
          <SectionTitle>🎯 Bu Ay İlerleme</SectionTitle>
          <CircularProgress
            percent={monthly.percent}
            label="Tamamlandı"
            centerSub={`${monthly.completed} / ${monthly.planned} gün`}
          />
          <div className="grid grid-cols-2 gap-3 w-full mt-6">
            <div className="glass !rounded-xl p-3 text-center">
              <div className="text-2xl font-black neon-text">{monthly.completed}</div>
              <div className="text-xs opacity-60">Tamamlanan gün</div>
            </div>
            <div className="glass !rounded-xl p-3 text-center">
              <div className="text-2xl font-black neon-text">{consistency.avgPerWeek}</div>
              <div className="text-xs opacity-60">Gün/hafta (ort.)</div>
            </div>
          </div>
        </div>
      </div>

      {/* BONUS: PR + Tutarlılık */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-strong neon-border p-5 sm:p-6">
          <SectionTitle>🏆 Kişisel Rekorlar</SectionTitle>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {prs.map((p, i) => (
              <div
                key={p.name}
                className="flex items-center justify-between glass !rounded-xl p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: i < 3 ? 'linear-gradient(135deg,#667eea,#ff006e)' : 'rgba(255,255,255,0.08)' }}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{p.name}</div>
                    <div className="text-xs opacity-60">{formatDateTR(p.date, { short: true })}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black neon-text">{p.weight} kg</div>
                  {p.isPR && <div className="text-[10px]" style={{ color: '#27ae60' }}>● güncel rekor</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-strong neon-border p-5 sm:p-6">
          <SectionTitle>🔥 Tutarlılık (Son 4 Hafta)</SectionTitle>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart
                data={consistency.weeks.map((c, i) => ({
                  hafta: i === 3 ? 'Bu hafta' : `${4 - i} hf önce`,
                  gun: c,
                }))}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="consGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff006e" />
                    <stop offset="100%" stopColor="#667eea" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="hafta" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} allowDecimals={false} domain={[0, 7]} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  formatter={(v) => [`${v} gün`, 'Antrenman']}
                  contentStyle={{ background: 'rgba(20,26,60,0.9)', border: '1px solid rgba(255,0,110,0.4)', borderRadius: 12 }}
                />
                <Bar dataKey="gun" fill="url(#consGrad)" radius={[8, 8, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm opacity-70 mt-3 text-center">
            Haftalık ortalama: <b className="neon-text">{consistency.avgPerWeek} gün</b>
          </p>
        </div>
      </div>
    </div>
  )
}
