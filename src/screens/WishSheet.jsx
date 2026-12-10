import { useState } from 'react'
import Sheet from '../components/Sheet'
import { useStore, newId } from '../lib/store'
import { WAIT_OPTIONS, suggestedWait, waitLabel } from '../data/constants'
import { money } from '../lib/format'

export default function WishSheet({ item, onClose, celebrate }) {
  const { save, remove } = useStore()
  const [name, setName] = useState(item?.name || '')
  const [price, setPrice] = useState(item ? String(item.price) : '')
  const [wait, setWait] = useState(item ? item.wait_days : 7)
  const [picked, setPicked] = useState(Boolean(item))
  const [saved, setSaved] = useState(item ? String(item.saved || 0) : '0')
  const [error, setError] = useState('')
  const suggestion = suggestedWait(price)
  const currentWait = picked ? wait : suggestion

  function submit(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Give it a name.')
    const p = Number(price)
    if (price === '' || !(p >= 0)) return setError('Enter a price (₹0 is fine).')
    const s = Math.max(0, Number(saved) || 0)
    const base = item || { id: newId(), added_at: new Date().toISOString(), status: 'waiting', resolved_at: null }
    let status = base.status
    if (status === 'waiting' && currentWait === 0) status = 'ready'
    save('wishlist', { ...base, name: name.trim(), price: p, wait_days: currentWait, saved: s, status })
    onClose()
    if (!item) celebrate('bird-gift', currentWait === 0 ? 'Ready to buy' : 'Tucked into the nest')
  }

  function del() {
    if (window.confirm(`Remove "${item.name}" from your wishlist?`)) {
      remove('wishlist', item.id)
      onClose()
    }
  }

  return (
    <Sheet title={item ? 'Edit wish' : 'Add to wishlist'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <input placeholder="Wireless headphones" value={name} onChange={(e) => { setName(e.target.value); setError('') }} aria-label="Name" autoFocus={!item} maxLength={60} />
        <label className="amount-box small">
          <span>₹</span>
          <input inputMode="decimal" placeholder="Price" value={price} onChange={(e) => { setPrice(e.target.value.replace(/[^0-9.]/g, '')); setError('') }} aria-label="Price" />
        </label>

        <div>
          <p className="label">How long to wait?</p>
          <div className="chips">
            {WAIT_OPTIONS.map((d) => (
              <button type="button" key={d} className={`chip ${currentWait === d ? 'on' : ''}`} onClick={() => { setWait(d); setPicked(true) }}>
                {waitLabel(d)}
              </button>
            ))}
          </div>
          {!picked && price !== '' && <p className="muted small hint">Suggested for {money(price)}. Tap another to change it.</p>}
        </div>

        {item && item.status !== 'bought' && (
          <div>
            <p className="label">Saved towards it</p>
            <label className="amount-box small">
              <span>₹</span>
              <input inputMode="decimal" value={saved} onChange={(e) => setSaved(e.target.value.replace(/[^0-9.]/g, ''))} aria-label="Saved so far" />
            </label>
            <div className="chips">
              {[100, 500, 1000].map((n) => (
                <button type="button" key={n} className="chip" onClick={() => setSaved(String((Number(saved) || 0) + n))}>+{money(n)}</button>
              ))}
            </div>
          </div>
        )}

        {error && <p className="error">{error}</p>}
        <button className="btn-primary">{item ? 'Save changes' : 'Add to wishlist'}</button>
        {item && <button type="button" className="btn-ghost danger" onClick={del}>Remove</button>}
      </form>
    </Sheet>
  )
}
