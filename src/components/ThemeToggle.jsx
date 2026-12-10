import { useState } from 'react'
import Icon from './Icon'

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  function flip() {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#0D0B12' : '#F6F0FF')
    try {
      localStorage.setItem('nest-theme', next)
    } catch {
      // ignore
    }
    setTheme(next)
  }

  return (
    <button className="round-btn" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
