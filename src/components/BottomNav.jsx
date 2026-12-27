import { NavLink } from 'react-router-dom'
import { ChartIcon, DumbbellIcon, ListIcon } from './Icons'

const TABS = [
  { to: '/', label: 'Bugün', icon: DumbbellIcon, end: true },
  { to: '/program', label: 'Program', icon: ListIcon },
  { to: '/gelisim', label: 'Gelişim', icon: ChartIcon },
]

export default function BottomNav() {
  return (
    <nav
      aria-label="Ana menü"
      className="fixed bottom-0 left-0 right-0 z-40 border-t"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-2xl mx-auto grid grid-cols-3">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className="flex flex-col items-center justify-center gap-1 min-h-[68px] py-2 transition-colors"
              style={({ isActive }) => ({
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              })}
            >
              {({ isActive }) => (
                <>
                  <span
                    className="flex items-center justify-center w-12 h-8 rounded-full transition-colors"
                    style={isActive ? { background: 'var(--accent-soft)' } : undefined}
                  >
                    <Icon size={22} />
                  </span>
                  <span className={`text-xs ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
