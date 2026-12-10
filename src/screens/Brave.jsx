import { useState } from 'react'
import { useStore, newId } from '../lib/store'
import { addDays, dayKey, parseDay } from '../lib/format'
import { BRAVE_CHEERS } from '../data/constants'
import Sheet from '../components/Sheet'
import Icon from '../components/Icon'

const pick = (list) => list[Math.floor(Math.random() * list.length)]

export default function Brave({ celebrate }) {
  const { brave, save, remove } = useStore()
  const [drop, setDrop] = useState('')
  const [note, setNote] = useState('')
  const [boxOpen, setBoxOpen] = useState(false)
  const [showDone, setShowDone] = useState(false)

  const box = brave.filter((b) => b.status === 'box').sort((a, b) => a.created_at.localeCompare(b.created_at))
  const active = brave.find((b) => b.status === 'active')
  const done = brave.filter((b) => b.status === 'done').sort((a, b) => (b.done_at || '').localeCompare(a.done_at || ''))
  const feathers = brave.reduce((s, b) => s + b.steps.filter((st) => st.done).length, 0) + done.length

  function addDrop(e) {
    e.preventDefault()
    if (!drop.trim()) return
    save('brave', { id: newId(), title: drop.trim(), status: 'box', steps: [], snooze_until: null, created_at: new Date().toISOString(), done_at: null })
    setDrop('')
    setNote('Safe in the box. You don’t have to look at it until you’re ready.')
    setTimeout(() => setNote(''), 3500)
  }

  function choose(item) {
    if (active) save('brave', { ...active, status: 'box' })
    save('brave', { ...item, status: 'active', snooze_until: null })
    setBoxOpen(false)
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Brave</h1>
        <span className="feather-pill">🪶 {feathers}</span>
      </header>

      <form className="card drop" onSubmit={addDrop}>
        <input placeholder="Drop a brave thing…" value={drop} onChange={(e) => setDrop(e.target.value)} aria-label="New brave thing" maxLength={80} />
        <button className="round-btn accent" aria-label="Add to the box"><Icon name="plus" /></button>
      </form>
      {note && <p className="muted small center fade-in">{note}</p>}

      <div className="two-col">
      <div className="col">
      {active ? (
        <ActiveCard item={active} save={save} celebrate={celebrate} />
      ) : (
        <section className="card empty">
          <img src="/bird/bird-sleepy.png" alt="" />
          <p><strong>Nothing picked right now.</strong></p>
          <p className="muted">That's okay. When you feel ready, open the box and choose one, even the smallest.</p>
        </section>
      )}

      </div>
      <div className="col">
      <button className="card box-btn" onClick={() => setBoxOpen(true)} disabled={box.length === 0}>
        <Icon name="box" />
        <span>{box.length === 0 ? 'The box is empty' : `Open the box · ${box.length} waiting`}</span>
      </button>

      <section className="card nest-card">
        <div className="card-head">
          <h2>Brave nest</h2>
          <span className="muted small">{feathers} {feathers === 1 ? 'feather' : 'feathers'}</span>
        </div>
        <p className="muted small">Every step you take adds a feather. These never go away.</p>
        <div className="feathers">
          {feathers === 0 ? <span className="muted small">Your first feather will land here.</span> : Array.from({ length: Math.min(feathers, 40) }, (_, i) => <span key={i}>🪶</span>)}
          {feathers > 40 && <span className="muted small">+{feathers - 40}</span>}
        </div>
        {done.length > 0 && (
          <>
            <button className="link-btn" onClick={() => setShowDone(!showDone)}>
              Brave things I did ({done.length}) {showDone ? '▴' : '▾'}
            </button>
            {showDone && (
              <ul className="done-list">
                {done.map((b) => (
                  <li key={b.id}>
                    <Icon name="check" size={16} /> {b.title}
                    <small className="muted"> · {parseDay(dayKey(b.done_at)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      </div>
      </div>

      {boxOpen && (
        <Sheet title="The box" onClose={() => setBoxOpen(false)}>
          <p className="muted small">Pick one when you feel ready. The others stay safe in here.</p>
          <div className="box-list">
            {box.map((b) => (
              <div key={b.id} className="box-item">
                <span>{b.title}</span>
                <button className="chip on" onClick={() => choose(b)}>Pick this</button>
                <button className="round-btn small" onClick={() => window.confirm(`Remove "${b.title}"?`) && remove('brave', b.id)} aria-label={`Remove ${b.title}`}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}

function ActiveCard({ item, save, celebrate }) {
  const [stepText, setStepText] = useState('')
  const [adding, setAdding] = useState(false)
  const today = dayKey()
  const snoozed = item.snooze_until && item.snooze_until > today
  const next = item.steps.find((s) => !s.done)
  const doneCount = item.steps.filter((s) => s.done).length

  const update = (patch) => save('brave', { ...item, ...patch })

  function addStep(e) {
    e.preventDefault()
    if (!stepText.trim()) return
    update({ steps: [...item.steps, { id: newId(), text: stepText.trim(), done: false }] })
    setStepText('')
    setAdding(false)
  }

  function finishStep() {
    update({ steps: item.steps.map((s) => (s.id === next.id ? { ...s, done: true, done_at: new Date().toISOString() } : s)) })
    celebrate('bird-brave', pick(BRAVE_CHEERS))
  }

  function finishAll() {
    update({ status: 'done', done_at: new Date().toISOString(), snooze_until: null })
    celebrate('bird-cheering', 'You did a brave thing!')
  }

  if (snoozed) {
    const label = item.snooze_until === addDays(today, 1) ? 'tomorrow' : parseDay(item.snooze_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    return (
      <section className="card brave-card rest">
        <img src="/bird/bird-sleepy.png" alt="" />
        <p className="muted small">Resting until {label}</p>
        <h2>{item.title}</h2>
        <p className="muted">Okay, another day. It'll be here when you're ready.</p>
        <button className="btn-ghost" onClick={() => update({ snooze_until: null })}>Actually, I'm ready now</button>
      </section>
    )
  }

  return (
    <section className="card brave-card">
      <img src="/bird/bird-brave.png" alt="" />
      <p className="muted small">Your brave thing</p>
      <h2>{item.title}</h2>

      {item.steps.length > 0 && (
        <div className="ladder" aria-label={`${doneCount} of ${item.steps.length} steps done`}>
          {item.steps.map((s) => <i key={s.id} className={s.done ? 'on' : ''} />)}
          <span className="muted small">{doneCount} of {item.steps.length} steps</span>
        </div>
      )}

      {next ? (
        <div className="next-step">
          <p className="label">Next tiny step</p>
          <p className="step-text">{next.text}</p>
          <button className="btn-primary" onClick={finishStep}><Icon name="check" size={18} /> Did this step</button>
        </div>
      ) : item.steps.length === 0 || adding ? null : (
        <div className="next-step">
          <p className="step-text">All your steps are done. Did the whole thing happen?</p>
        </div>
      )}

      {(item.steps.length === 0 || adding) && (
        <form className="step-form" onSubmit={addStep}>
          <p className="label">{item.steps.length === 0 ? 'What’s one tiny first step?' : 'Add a step'}</p>
          <div className="drop-row">
            <input placeholder="Write down what I want to say" value={stepText} onChange={(e) => setStepText(e.target.value)} autoFocus={adding} aria-label="Step" maxLength={80} />
            <button className="round-btn accent" aria-label="Add step"><Icon name="plus" /></button>
          </div>
        </form>
      )}

      <div className="brave-actions">
        {item.steps.length > 0 && !adding && <button className="link-btn" onClick={() => setAdding(true)}>+ Add a step</button>}
        <button className="btn-ghost" onClick={() => update({ snooze_until: addDays(today, 1) })}>🌙 Not today</button>
        <button className="btn-soft" onClick={finishAll}>I did it! 🎉</button>
        <button className="link-btn" onClick={() => update({ status: 'box' })}>Put back in the box</button>
      </div>
    </section>
  )
}
