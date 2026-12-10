export const CATEGORIES = [
  { id: 'food', name: 'Food', emoji: '🍲', color: '#8E6BF2' },
  { id: 'bills', name: 'Bills', emoji: '💡', color: '#F28DB2' },
  { id: 'travel', name: 'Travel', emoji: '🛺', color: '#6FCF97' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️', color: '#F6C35B' },
  { id: 'health', name: 'Health', emoji: '🩺', color: '#5BC0EB' },
  { id: 'fun', name: 'Fun', emoji: '🎈', color: '#FF9F6E' },
  { id: 'other', name: 'Other', emoji: '📦', color: '#9CA3C9' },
]

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1]

export const WAIT_OPTIONS = [0, 1, 3, 7, 14, 30]

export function suggestedWait(price) {
  const p = Number(price) || 0
  if (p < 500) return 1
  if (p < 2000) return 3
  if (p < 10000) return 7
  return 14
}

export const waitLabel = (d) => (d === 0 ? 'No wait' : d === 1 ? '1 day' : `${d} days`)

export const CHEERS = ['Saved!', 'Got it!', 'Nicely done', 'All tucked in', 'Noted!']
export const BRAVE_CHEERS = ['That was brave', 'A new feather!', 'Look at you go', 'One step braver']
