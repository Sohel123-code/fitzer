import React, { useState, useEffect } from 'react'

import { returnPage } from './navigation'
import { AuthContext } from './useAuth'
import { syncTraining } from './lib/fitnessSync'

// Public pages can paint while the browser fetches the account client.
const loadClient = () => import('./lib/supabaseClient')

function authRedirect() {
  const target = new URL('/login.html', window.location.origin)
  if (new URLSearchParams(window.location.search).has('next'))
    target.searchParams.set('next', returnPage())
  return target.href
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)
  const [syncedId, setSyncedId] = useState(null)
  const userId = user?.id

  const formatUser = (supabaseUser) => {
    if (!supabaseUser) return null
    const meta = supabaseUser.user_metadata || {}
    return {
      id: supabaseUser.id,
      email: supabaseUser.email,
      name: meta.full_name || meta.name || supabaseUser.email?.split('@')[0] || 'Athlete',
      username:
        meta.username || meta.preferred_username || supabaseUser.email?.split('@')[0] || 'athlete',
      avatar_url: meta.avatar_url || meta.picture || null,
      user_metadata: meta,
    }
  }

  useEffect(() => {
    let active = true
    let subscription

    function applySession(nextSession) {
      if (!active) return
      const nextUser = formatUser(nextSession?.user)
      setSession(nextSession)
      setUser(nextUser)
      if (nextUser) localStorage.setItem('fitzer.user', JSON.stringify(nextUser))
      else localStorage.removeItem('fitzer.user')
      setLoading(false)
    }

    async function connect() {
      const { supabase } = await loadClient()
      if (!active) return
      // Supabase delivers the initial session and subsequent login/logout changes here.
      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        applySession(nextSession)
      })
      subscription = data.subscription
    }

    connect().catch((error) => {
      console.error('[Fitzer Auth] Could not initialize account session:', error)
      if (active) setLoading(false)
    })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  // Run outside Supabase's auth callback so the session lock is released first.
  useEffect(() => {
    if (!userId) return
    let active = true
    let timer
    let request
    async function refresh() {
      request?.abort()
      const controller = new AbortController()
      request = controller
      const timeout = setTimeout(() => controller.abort(), 4500)
      try {
        await syncTraining(userId, controller.signal)
      } catch {
        if (active) console.warn('Training sync unavailable. Keeping local progress.')
      } finally {
        clearTimeout(timeout)
        if (active && request === controller) setSyncedId(userId)
      }
    }
    function schedule(event) {
      if (event.detail !== userId) return
      clearTimeout(timer)
      timer = setTimeout(refresh, 400)
    }
    refresh()
    window.addEventListener('fitzer:training', schedule)
    window.addEventListener('online', refresh)
    return () => {
      active = false
      clearTimeout(timer)
      request?.abort()
      window.removeEventListener('fitzer:training', schedule)
      window.removeEventListener('online', refresh)
    }
  }, [userId])

  const signIn = async (email, password) => {
    const { supabase } = await loadClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  const signUp = async (email, password, name, username) => {
    const { supabase } = await loadClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: authRedirect(),
        data: {
          full_name: name || email.split('@')[0],
          name: name || email.split('@')[0],
          username: username || email.split('@')[0],
        },
      },
    })
    if (error) throw error
    return data
  }

  const signInWithGoogle = async () => {
    const { supabase, googleEnabled } = await loadClient()
    if (!(await googleEnabled())) {
      throw new Error('Google sign-in is currently unavailable. Please use email and password.')
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: authRedirect(),
        queryParams: { prompt: 'select_account' },
      },
    })
    if (error) throw error
    return data
  }

  const updateName = async (name) => {
    const { supabase } = await loadClient()
    const { error } = await supabase.auth.updateUser({ data: { full_name: name, name } })
    if (error) throw error
  }

  const signOut = async () => {
    setSigningOut(true)
    try {
      const { supabase } = await loadClient()
      const { error } = await supabase.auth.signOut()
      if (error) console.error('[Fitzer Auth] SignOut error:', error.message)
    } finally {
      localStorage.removeItem('fitzer.user')
      window.location.replace('/')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading: loading || Boolean(userId && syncedId !== userId),
        signingOut,
        isAuthenticated: !!session?.user,
        signIn,
        signUp,
        signInWithGoogle,
        updateName,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
