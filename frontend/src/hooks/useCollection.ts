import { useCallback, useEffect, useMemo, useState } from 'react'

import { api } from '@/services/api'
import type { Card, FilterOption, OwnedCard, SortOption } from '@/types'
import { RARITY_ORDER } from '@/types'

interface UseCollectionOptions {
  setId: number | null
}

export function useCollection({ setId }: UseCollectionOptions) {
  const [ownedCards, setOwnedCards] = useState<OwnedCard[]>([])
  const [allCards, setAllCards] = useState<Card[]>([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('number')
  const [filter, setFilter] = useState<FilterOption>('all')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [collection, cards] = await Promise.all([
        api.getCollection(setId ?? undefined),
        setId ? api.getCards(setId) : api.getCards(),
      ])
      setOwnedCards(collection.cards)
      setAllCards(cards)
    } finally {
      setLoading(false)
    }
  }, [setId])

  useEffect(() => {
    void load()
  }, [load])

  const ownedMap = useMemo(
    () => new Map(ownedCards.map((entry) => [entry.card_id, entry])),
    [ownedCards],
  )

  const filteredCards = useMemo(() => {
    const query = search.trim().toLowerCase()
    const entries = allCards
      .map((card) => ({
        card,
        owned: ownedMap.get(card.id),
      }))
      .filter(({ card, owned }) => {
        if (query) {
          const haystack = `${card.name} ${card.number} ${card.rarity} ${card.tags.join(' ')}`.toLowerCase()
          if (!haystack.includes(query)) return false
        }

        switch (filter) {
          case 'owned':
            return Boolean(owned)
          case 'missing':
            return !owned
          case 'favorites':
            return owned?.is_favorite
          case 'duplicates':
            return (owned?.duplicate_count ?? 0) > 1
          default:
            return true
        }
      })

    entries.sort((a, b) => {
      switch (sort) {
        case 'name':
          return a.card.name.localeCompare(b.card.name)
        case 'rarity':
          return (RARITY_ORDER[b.card.rarity] ?? 0) - (RARITY_ORDER[a.card.rarity] ?? 0)
        case 'recent':
          return (
            new Date(b.owned?.last_acquired_at ?? 0).getTime() -
            new Date(a.owned?.last_acquired_at ?? 0).getTime()
          )
        default:
          return a.card.number.localeCompare(b.card.number, undefined, { numeric: true })
      }
    })

    return entries
  }, [allCards, ownedMap, search, sort, filter])

  const completionPercentage = useMemo(() => {
    if (!allCards.length) return 0
    const uniqueOwned = allCards.filter((card) => ownedMap.has(card.id)).length
    return Math.round((uniqueOwned / allCards.length) * 10000) / 100
  }, [allCards, ownedMap])

  const toggleFavorite = async (cardId: number, isFavorite: boolean) => {
    await api.toggleFavorite(cardId, isFavorite)
    setOwnedCards((prev) =>
      prev.map((entry) =>
        entry.card_id === cardId ? { ...entry, is_favorite: isFavorite } : entry,
      ),
    )
  }

  return {
    filteredCards,
    completionPercentage,
    search,
    setSearch,
    sort,
    setSort,
    filter,
    setFilter,
    loading,
    refresh: load,
    toggleFavorite,
    ownedCount: ownedMap.size,
    totalInSet: allCards.length,
  }
}
