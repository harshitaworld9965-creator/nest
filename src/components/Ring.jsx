// Donut chart: one arc per category, biggest first.
export default function Ring({ parts, size = 130 }) {
  const total = parts.reduce((s, p) => s + p.value, 0)
  const r = 46
  const C = 2 * Math.PI * r
  const gap = parts.length > 1 ? 3 : 0
  let offset = 0
  const top = parts[0]

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className="ring" role="img" aria-label="Spending by category">
      <circle cx="60" cy="60" r={r} className="ring-track" strokeWidth="14" fill="none" />
      {parts.map((p) => {
        const len = Math.max(0, (p.value / total) * C - gap)
        const el = (
          <circle
            key={p.id}
            cx="60" cy="60" r={r} fill="none" stroke={p.color} strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${len} ${C}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)"
          />
        )
        offset += (p.value / total) * C
        return el
      })}
      {top && (
        <>
          <text x="60" y="56" textAnchor="middle" className="ring-sub">{top.name}</text>
          <text x="60" y="75" textAnchor="middle" className="ring-big">{Math.round((top.value / total) * 100)}%</text>
        </>
      )}
    </svg>
  )
}
