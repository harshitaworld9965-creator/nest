import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { supabase, hasSupabase } from './supabase'

const LOCAL_KEY = 'nest-v1'
const TABLES = { expenses: 'expenses', wishlist: 'wishlist_items', brave: 'brave_things' }
const StoreContext = createContext(null)

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY))
    if (saved && saved.expenses) return saved
  } catch {
    // ignore broken local data
  }
  return { expenses: [], wishlist: [], brave: [] }
}

const strip = ({ user_id, ...rest }) => rest

export function StoreProvider({ session, children }) {
  const [state, setState] = useState(loadLocal)
  const [loading, setLoading] = useState(Boolean(session))
  const userId = session?.user?.id
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state))
  }, [state])

  // Load everything from Supabase after signing in.
  useEffect(() => {
    if (!supabase || !userId) return
    let cancelled = false
    async function load() {
      setLoading(true)
      const results = await Promise.all(Object.values(TABLES).map((t) => supabase.from(t).select('*')))
      if (cancelled) return
      const error = results.find((r) => r.error)?.error
      if (error) {
        console.error(error)
        setLoading(false)
        return
      }
      const [expenses, wishlist, brave] = results.map((r) => r.data.map(strip))
      // First sign-in on a device that already has data: copy it up.
      const local = stateRef.current
      const empty = expenses.length + wishlist.length + brave.length === 0
      if (empty && local.expenses.length + local.wishlist.length + local.brave.length > 0) {
        await Promise.all(
          Object.entries(TABLES).map(([key, table]) =>
            local[key].length ? supabase.from(table).insert(local[key].map((r) => ({ ...r, user_id: userId }))) : null
          )
        )
        setLoading(false)
        return
      }
      setState({ expenses, wishlist, brave })
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const save = useCallback(
    (key, item) => {
      setState((s) => {
        const exists = s[key].some((r) => r.id === item.id)
        return { ...s, [key]: exists ? s[key].map((r) => (r.id === item.id ? item : r)) : [...s[key], item] }
      })
      if (supabase && userId) {
        supabase.from(TABLES[key]).upsert({ ...item, user_id: userId }).then(({ error }) => error && console.error(error))
      }
    },
    [userId]
  )

  const remove = useCallback(
    (key, id) => {
      setState((s) => ({ ...s, [key]: s[key].filter((r) => r.id !== id) }))
      if (supabase && userId) {
        supabase.from(TABLES[key]).delete().eq('id', id).then(({ error }) => error && console.error(error))
      }
    },
    [userId]
  )

  const value = { ...state, loading, save, remove, synced: hasSupabase && Boolean(userId) }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}

export const newId = () => crypto.randomUUID()
