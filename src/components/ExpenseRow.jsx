import { categoryById } from '../data/constants'
import { friendlyDay, money } from '../lib/format'

export default function ExpenseRow({ expense, onClick, showDate = true }) {
  const cat = categoryById(expense.category)
  return (
    <button className="exp-row" onClick={onClick}>
      <span className="exp-ic" style={{ '--c': cat.color }}>{cat.emoji}</span>
      <span className="exp-text">
        <strong>{expense.note || cat.name}</strong>
        <small>
          {cat.name}
          {showDate && ` · ${friendlyDay(expense.date)}`}
        </small>
      </span>
      <span className="exp-amt">−{money(expense.amount)}</span>
    </button>
  )
}
