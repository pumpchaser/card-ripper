import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { api } from '@/services/api'
import type { User } from '@/types'

const TOKEN_KEY = 'card_ripper_token'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)

  const persistSession = useCallback((accessToken: string, nextUser: User) => {
    localStorage.setItem(TOKEN_KEY, accessToken)
    setToken(accessToken)
    setUser(nextUser)
  }, [])

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!token) {
      setUser(null)
      return
    }
    const me = await api.getMe()
    setUser(me)
  }, [token])

  useEffect(() => {
    const restore = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const me = await api.getMe()
        setUser(me)
      } catch {
        clearSession()
      } finally {
        setLoading(false)
      }
    }
    void restore()
  }, [token, clearSession])

  const login = useCallback(
    async (username: string, password: string) => {
      const response = await api.login(username, password)
      persistSession(response.access_token, response.user)
    },
    [persistSession],
  )

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const response = await api.register(username, email, password)
      persistSession(response.access_token, response.user)
    },
    [persistSession],
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, refreshUser }),
    [user, token, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
