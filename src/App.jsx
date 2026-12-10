import { useCallback, useEffect, useState } from 'react'
import { supabase, hasSupabase } from './lib/supabase'
import { StoreProvider, useStore } from './lib/store'
import BottomNav from './components/BottomNav'
import Celebrate from './components/Celebrate'
import Login from './screens/Login'
import Home from './screens/Home'
import Expenses from './screens/Expenses'
import Wishlist from './screens/Wishlist'
import Brave from './screens/Brave'
import ExpenseSheet from './screens/ExpenseSheet'

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(hasSupabase)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (checking) return <Loading />
  if (hasSupabase && !session) return <Login />

  return (
    <StoreProvider session={session}>
      <Shell />
    </StoreProvider>
  )
}

function Shell() {
  const { loading } = useStore()
  const [tab, setTab] = useState('home')
  const [cheer, setCheer] = useState(null)
  const [editing, setEditing] = useState(null) // null | 'new' | expense

  const celebrate = useCallback((pose = 'bird-cheering', words) => setCheer({ pose, words, key: Date.now() }), [])

  if (loading) return <Loading />

  const props = { celebrate, goTo: setTab, addExpense: () => setEditing('new'), editExpense: setEditing }

  return (
    <div className="app">
      <main className="screen">
        {tab === 'home' && <Home {...props} />}
        {tab === 'expenses' && <Expenses {...props} />}
        {tab === 'wishlist' && <Wishlist {...props} />}
        {tab === 'brave' && <Brave {...props} />}
      </main>
      <BottomNav tab={tab} setTab={setTab} />
      {editing && (
        <ExpenseSheet expense={editing === 'new' ? null : editing} onClose={() => setEditing(null)} celebrate={celebrate} />
      )}
      {cheer && <Celebrate key={cheer.key} pose={cheer.pose} words={cheer.words} onDone={() => setCheer(null)} />}
    </div>
  )
}

function Loading() {
  return (
    <div className="loading">
      <img src="/bird/bird-sleepy.png" alt="" />
      <p>Just a moment…</p>
    </div>
  )
}
