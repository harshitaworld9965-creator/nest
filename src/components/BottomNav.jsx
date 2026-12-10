import Icon from './Icon'

const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'brave', label: 'Brave' },
]

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="nav" aria-label="Main">
      {TABS.map((t) => {
        const on = tab === t.id
        return (
          <button key={t.id} className={`nav-btn ${on ? 'on' : ''}`} onClick={() => setTab(t.id)} aria-label={t.label} aria-current={on ? 'page' : undefined}>
            <Icon name={t.id} />
            <span className="nav-label">{t.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
