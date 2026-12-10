const pad = (n) => String(n).padStart(2, '0')

export function dayKey(date = new Date()) {
  const d = new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = parseDay(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function monthKey(date = new Date()) {
  return dayKey(date).slice(0, 7)
}

export function shiftMonth(key, n) {
  const [y, m] = key.split('-').map(Number)
  return monthKey(new Date(y, m - 1 + n, 1))
}

export function monthName(key) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export function monthShort(key) {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long' })
}

export function friendlyDay(key) {
  const today = dayKey()
  if (key === today) return 'Today'
  if (key === addDays(today, -1)) return 'Yesterday'
  return parseDay(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

const whole = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const paise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 })
// ₹1,200 for whole rupees, ₹999.50 when there are paise
export const money = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100
  return Number.isInteger(v) ? whole.format(v) : paise.format(v)
}

export function daysLeft(item) {
  const end = new Date(item.added_at).getTime() + item.wait_days * 864e5
  return Math.max(0, Math.ceil((end - Date.now()) / 864e5))
}
