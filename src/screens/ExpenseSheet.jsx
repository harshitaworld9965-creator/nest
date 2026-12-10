import { useState } from 'react'
import Sheet from '../components/Sheet'
import { useStore, newId } from '../lib/store'
import { CATEGORIES } from '../data/constants'
import { dayKey } from '../lib/format'

export default function ExpenseSheet({ expense, onClose, celebrate }) {
  const { save, remove } = useStore()
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [category, setCategory] = useState(expense?.category || 'food')
  const [note, setNote] = useState(expense?.note || '')
  const [date, setDate] = useState(expense?.date || dayKey())
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const value = Number(amount)
    if (!amount || !(value > 0)) return setError('Enter an amount above ₹0.')
    if (!date) return setError('Pick a date.')
    save('expenses', {
      id: expense?.id || newId(),
      amount: Math.round(value * 100) / 100,
      category,
      note: note.trim(),
      date,
      created_at: expense?.created_at || new Date().toISOString(),
    })
    onClose()
    if (!expense) celebrate('bird-cheering')
  }

  function del() {
    if (window.confirm('Delete this expense?')) {
      remove('expenses', expense.id)
      onClose()
    }
  }

  return (
    <Sheet title={expense ? 'Edit expense' : 'Add expense'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <label className="amount-box">
          <span>₹</span>
          <input
            inputMode="decimal"
            placeholder="0"
            value={amount}
            autoFocus={!expense}
            onChange={(e) => {
              setAmount(e.target.value.replace(/[^0-9.]/g, ''))
              setError('')
            }}
            aria-label="Amount"
          />
        </label>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c.id} className={`chip ${category === c.id ? 'on' : ''}`} onClick={() => setCategory(c.id)}>
              {c.emoji} {c.name}
            </button>
          ))}
        </div>
        <input placeholder="What was it? (optional)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Note" maxLength={60} />
        <label className="field">
          Date
          <input type="date" value={date} max={dayKey()} onChange={(e) => setDate(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn-primary">{expense ? 'Save changes' : 'Save'}</button>
        {expense && (
          <button type="button" className="btn-ghost danger" onClick={del}>
            Delete expense
          </button>
        )}
      </form>
    </Sheet>
  )
}
