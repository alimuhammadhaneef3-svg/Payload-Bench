import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

const AuthContext = createContext({ user: null, loading: true, error: null })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    let authEventReceived = false

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true
      setUser(session?.user ?? null)
      setError(null)
      setLoading(false)
    })

    const loadSession = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError

        if (active && !authEventReceived) {
          setUser(data.session?.user ?? null)
          setError(null)
        }
      } catch (sessionError) {
        if (active && !authEventReceived) {
          setUser(null)
          setError(sessionError instanceof Error ? sessionError.message : 'Unable to load your sign-in status.')
        }
        //finally always executed
      } finally {
        if (active && !authEventReceived) setLoading(false)
      }
    }

    void loadSession()

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)