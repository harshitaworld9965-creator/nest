import { useStore } from '../lib/store'
import { monthKey, monthShort, shiftMonth, money, daysLeft } from '../lib/format'
import { CATEGORIES } from '../data/constants'
import ThemeToggle from '../components/ThemeToggle'
import Ring from '../components/Ring'
import ExpenseRow from '../components/ExpenseRow'
import Icon from '../components/Icon'

export function monthTotals(expenses, month) {
  const list = expenses.filter((e) => e.date.startsWith(month))
  const total = list.reduce((s, e) => s + Number(e.amount), 0)
  const parts = CATEGORIES.map((c) => ({ ...c, value: list.filter((e) => e.category === c.id).reduce((s, e) => s + Number(e.amount), 0) }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value)
  return { list, total, parts }
}

export default function Home({ goTo, addExpense, editExpense }) {
  const { expenses, wishlist } = useStore()
  const month = monthKey()
  const { total, parts } = monthTotals(expenses, month)
  const last = monthTotals(expenses, shiftMonth(month, -1)).total
  const recent = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at)).slice(0, 3)
  const wish =
    wishlist.find((w) => w.status === 'waiting' && daysLeft(w) === 0) ||
    wishlist.find((w) => w.status === 'waiting') ||
    wishlist.find((w) => w.status === 'ready')

  const [rupees, paise] = money(total).split('.')
  let compare = 'Your first month in Nest'
  if (last > 0) {
    const diff = total - last
    compare = diff <= 0 ? `${money(-diff)} less than ${monthShort(shiftMonth(month, -1))}` : `${money(diff)} more than ${monthShort(shiftMonth(month, -1))}`
  }

  return (
    <div className="home">
      <header className="top">
        <div>
          <p className="muted">Hi Harshita</p>
          <h1 className="title">{monthShort(month)}</h1>
        </div>
        <ThemeToggle />
      </header>

      <div className="home-grid">
          <section className="hero">
            <p className="hero-lbl">Spent this month</p>
            <p className="hero-amt">
              {rupees}
              {paise && <small>.{paise}</small>}
            </p>
            <p className="hero-sub">{compare}</p>
            <img src="/bird/bird-coin.png" alt="" className="hero-bird" />
            <button className="hero-add" onClick={addExpense}>
              <Icon name="plus" size={18} /> Add expense
            </button>
          </section>

          <section className="card ring-card">
            <div className="card-head">
              <h2>Where it went</h2>
              <span className="muted small">{monthShort(month)}</span>
            </div>
            {parts.length === 0 ? (
              <div className="empty">
                <img src="/bird/bird-sleepy.png" alt="" />
                <p className="muted">Nothing spent yet this month.</p>
              </div>
            ) : (
              <div className="ring-row">
                <Ring parts={parts} />
                <div className="legend">
                  {parts.map((p) => (
                    <div key={p.id}>
                      <i style={{ background: p.color }} />
                      {p.name}
                      <em>{money(p.value)}</em>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Recent</h2>
              <button className="link-btn" onClick={() => goTo('expenses')}>See all</button>
            </div>
            {recent.length === 0 ? (
              <p className="muted">Your expenses will show up here.</p>
            ) : (
              recent.map((e) => <ExpenseRow key={e.id} expense={e} onClick={() => editExpense(e)} />)
            )}
          </section>

          <button className="card wish-peek" onClick={() => goTo('wishlist')}>
            <img src="/bird/bird-gift.png" alt="" />
            {wish ? (
              <span>
                <strong>{wish.name}</strong>
                <small className="muted">{money(wish.price)} on your wishlist</small>
                <span className="pill">
                  {wish.status === 'ready' ? 'Ready to buy' : daysLeft(wish) === 0 ? 'Still want it? Decide now' : `Still want it? ${daysLeft(wish)} ${daysLeft(wish) === 1 ? 'day' : 'days'} left`}
                </span>
              </span>
            ) : (
              <span>
                <strong>Wishlist</strong>
                <small className="muted">Add something you want and give it time.</small>
              </span>
            )}
          </button>
      </div>
    </div>
  )
}
