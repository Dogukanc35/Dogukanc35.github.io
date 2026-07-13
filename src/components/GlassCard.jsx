// Tekrar kullanılabilir glassmorphism kart
export default function GlassCard({ children, className = '', hover = true, glow = false, style }) {
  return (
    <div
      className={`glass p-5 transition-all duration-300 ${
        hover ? 'hover:scale-[1.02] hover:-translate-y-1 hover:shadow-2xl' : ''
      } ${glow ? 'animate-glow' : ''} ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}
