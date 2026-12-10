import { useState } from 'react'
import { useStore } from '../lib/store'
import { money, daysLeft } from '../lib/format'
import Icon from '../components/Icon'
import WishSheet from './WishSheet'

export default function Wishlist({ celebrate }) {
  const { wishlist, save } = useStore()
  const [editing, setEditing] = useState(null) // null | 'new' | item
  const [showBought, setShowBought] = useState(false)

  const waiting = wishlist.filter((w) => w.status === 'waiting')
  const decide = waiting.filter((w) => daysLeft(w) === 0)
  const counting = waiting.filter((w) => daysLeft(w) > 0).sort((a, b) => daysLeft(a) - daysLeft(b))
  const ready = wishlist.filter((w) => w.status === 'ready')
  const bought = wishlist.filter((w) => w.status === 'bought').sort((a, b) => (b.resolved_at || '').localeCompare(a.resolved_at || ''))
  const letGo = wishlist.filter((w) => w.status === 'let_go')
  const kept = letGo.reduce((s, w) => s + Number(w.price), 0)

  const update = (w, patch) => save('wishlist', { ...w, ...patch })
  const now = () => new Date().toISOString()

  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Wishlist</h1>
        <button className="round-btn accent" onClick={() => setEditing('new')} aria-label="Add to wishlist"><Icon name="plus" /></button>
      </header>

      <div className="two-col">
      <div className="col">
      {kept > 0 && (
        <section className="card kept">
          <img src="/bird/bird-cheering.png" alt="" />
          <div>
            <p className="big-num">{money(kept)}</p>
            <p className="muted small">not spent by letting go of {letGo.length} {letGo.length === 1 ? 'thing' : 'things'}</p>
          </div>
        </section>
      )}

      {wishlist.length === 0 && (
        <section className="card empty">
          <img src="/bird/bird-gift.png" alt="" />
          <p><strong>Want something?</strong></p>
          <p className="muted">Add it here and give it a little time. If you still want it later, it's yours guilt-free.</p>
          <button className="btn-primary" onClick={() => setEditing('new')}>Add to wishlist</button>
        </section>
      )}

      {decide.map((w) => (
        <section key={w.id} className="card decide">
          <img src="/bird/bird-thinking.png" alt="" />
          <div className="decide-body">
            <p className="muted small">The wait is over</p>
            <h2>Still want {w.name}?</h2>
            <p className="muted">{money(w.price)}</p>
            <div className="pair">
              <button className="btn-ghost" onClick={() => { update(w, { status: 'let_go', resolved_at: now() }); celebrate('bird-cheering', `${money(w.price)} kept!`) }}>No, let it go</button>
              <button className="btn-primary" onClick={() => update(w, { status: 'ready' })}>Yes, I still want it</button>
            </div>
          </div>
        </section>
      ))}
      </div>

      {(counting.length > 0 || ready.length > 0 || bought.length > 0) && (
      <div className="col">
      {counting.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>Waiting</h2><span className="muted small">{counting.length}</span></div>
          {counting.map((w) => {
            const left = daysLeft(w)
            return (
              <button key={w.id} className="wish-row" onClick={() => setEditing(w)}>
                <span className="wish-text">
                  <strong>{w.name}</strong>
                  <small className="muted">{money(w.price)} · {left} {left === 1 ? 'day' : 'days'} left</small>
                  <span className="bar"><span style={{ width: `${((w.wait_days - left) / w.wait_days) * 100}%` }} /></span>
                </span>
              </button>
            )
          })}
        </section>
      )}

      {ready.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>Ready to buy</h2><span className="muted small">{ready.length}</span></div>
          {ready.map((w) => (
            <div key={w.id} className="wish-row">
              <button className="wish-text" onClick={() => setEditing(w)}>
                <strong>{w.name}</strong>
                <small className="muted">
                  {money(w.price)}
                  {Number(w.saved) > 0 && ` · ${money(w.saved)} saved`}
                </small>
                {Number(w.saved) > 0 && Number(w.price) > 0 && (
                  <span className="bar"><span style={{ width: `${Math.min(100, (w.saved / w.price) * 100)}%` }} /></span>
                )}
              </button>
              <button className="chip on" onClick={() => { update(w, { status: 'bought', resolved_at: now() }); celebrate('bird-gift', 'Enjoy it!') }}>
                <Icon name="check" size={16} /> Bought
              </button>
            </div>
          ))}
          <p className="muted small hint">Tap an item to add money you've saved towards it.</p>
        </section>
      )}

      {bought.length > 0 && (
        <section className="card">
          <button className="card-head full" onClick={() => setShowBought(!showBought)}>
            <h2>Bought</h2>
            <span className="muted small">{bought.length} {showBought ? '▴' : '▾'}</span>
          </button>
          {showBought && bought.map((w) => (
            <div key={w.id} className="wish-row static">
              <span className="wish-text"><strong>{w.name}</strong><small className="muted">{money(w.price)}</small></span>
            </div>
          ))}
        </section>
      )}

      </div>
      )}
      </div>

      {editing && <WishSheet item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} celebrate={celebrate} />}
    </div>
  )
}
