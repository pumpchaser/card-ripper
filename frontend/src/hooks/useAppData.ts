import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/services/api'
import type { CardSet, CollectionStats } from '@/types'

interface UseAppDataResult {
  sets: CardSet[]
  stats: CollectionStats | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useAppData(): UseAppDataResult {
  const { token, refreshUser } = useAuth()
  const [sets, setSets] = useState<CardSet[]>([])
  const [stats, setStats] = useState<CollectionStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const [setsData, statsData] = await Promise.all([
        api.getSets(),
        api.getCollectionStats(),
      ])
      setSets(setsData)
      setStats(statsData)
      await refreshUser()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token, refreshUser])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { sets, stats, loading, error, refresh }
}
