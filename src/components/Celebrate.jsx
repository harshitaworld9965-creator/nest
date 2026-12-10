import { useEffect, useMemo } from 'react'
import { CHEERS } from '../data/constants'

export default function Celebrate({ pose = 'bird-cheering', words, onDone }) {
  const text = useMemo(() => words || CHEERS[Math.floor(Math.random() * CHEERS.length)], [words])
  const sparkles = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ i, x: Math.random() * 220 - 110, d: Math.random() * 0.3 })), [])

  useEffect(() => {
    const t = setTimeout(onDone, 1500)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="celebrate" onClick={onDone} aria-live="polite">
      <div className="celebrate-pop">
        {sparkles.map((s) => (
          <span key={s.i} className="spark" style={{ '--x': `${s.x}px`, animationDelay: `${s.d}s` }}>
            {s.i % 3 === 0 ? '🪶' : s.i % 2 ? '💜' : '✨'}
          </span>
        ))}
        <img src={`/bird/${pose}.png`} alt="" />
        <p>{text}</p>
      </div>
    </div>
  )
}
