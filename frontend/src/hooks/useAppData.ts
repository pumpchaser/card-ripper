import { useCallback, useEffect, useState } from 'react'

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
  const [sets, setSets] = useState<CardSet[]>([])
  const [stats, setStats] = useState<CollectionStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [setsData, statsData] = await Promise.all([
        api.getSets(),
        api.getCollectionStats(),
      ])
      setSets(setsData)
      setStats(statsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { sets, stats, loading, error, refresh }
}
