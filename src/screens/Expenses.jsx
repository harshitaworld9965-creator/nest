import { useState } from 'react'
import { useStore } from '../lib/store'
import { monthKey, monthName, shiftMonth, money, friendlyDay } from '../lib/format'
import { CATEGORIES } from '../data/constants'
import ExpenseRow from '../components/ExpenseRow'
import Icon from '../components/Icon'
import Ring from '../components/Ring'
import { monthTotals } from './Home'

export default function Expenses({ addExpense, editExpense }) {
  const { expenses } = useStore()
  const [month, setMonth] = useState(monthKey())
  const [filter, setFilter] = useState('all')
  const { list, total, parts } = monthTotals(expenses, month)
  const shown = (filter === 'all' ? list : list.filter((e) => e.category === filter)).sort(
    (a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at)
  )
  const shownTotal = shown.reduce((s, e) => s + Number(e.amount), 0)
  const groups = shown.reduce((acc, e) => {
    ;(acc[e.date] ||= []).push(e)
    return acc
  }, {})
  const isThisMonth = month === monthKey()

  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Expenses</h1>
        <button className="round-btn accent" onClick={addExpense} aria-label="Add expense">
          <Icon name="plus" />
        </button>
      </header>

      <div className="two-col exp-layout">
      <div className="col">
      <section className="card month-card">
        <div className="month-bar">
          <button className="round-btn small" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><Icon name="left" size={18} /></button>
          <strong>{monthName(month)}</strong>
          <button className="round-btn small" disabled={isThisMonth} onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Next month"><Icon name="right" size={18} /></button>
        </div>
        <div className="month-sum">
          {parts.length > 0 && <Ring parts={parts} size={96} />}
          <div>
            <p className="muted small">{filter === 'all' ? 'Total spent' : `Spent on ${CATEGORIES.find((c) => c.id === filter).name}`}</p>
            <p className="big-num">{money(filter === 'all' ? total : shownTotal)}</p>
            <p className="muted small">{shown.length} {shown.length === 1 ? 'expense' : 'expenses'}</p>
          </div>
        </div>
      </section>

      <div className="chips scroll">
        <button className={`chip ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${filter === c.id ? 'on' : ''}`} onClick={() => setFilter(c.id)}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>
      </div>

      <div className="col">
      {shown.length === 0 ? (
        <div className="card empty">
          <img src="/bird/bird-sleepy.png" alt="" />
          <p className="muted">Nothing here for {monthName(month)}.</p>
        </div>
      ) : (
        Object.entries(groups).map(([day, items]) => (
          <section key={day} className="card day-group">
            <div className="card-head">
              <h2>{friendlyDay(day)}</h2>
              <span className="muted small">{money(items.reduce((s, e) => s + Number(e.amount), 0))}</span>
            </div>
            {items.map((e) => (
              <ExpenseRow key={e.id} expense={e} showDate={false} onClick={() => editExpense(e)} />
            ))}
          </section>
        ))
      )}
      </div>
      </div>
    </div>
  )
}
