import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

import { Layout } from '@/components/Layout'
import { TradingCard } from '@/components/TradingCard'
import { useAppData } from '@/hooks/useAppData'
import { useCollection } from '@/hooks/useCollection'
import type { FilterOption, SortOption } from '@/types'

export function CollectionPage() {
  const { sets, stats } = useAppData()
  const [selectedSetId, setSelectedSetId] = useState<number | null>(null)

  useEffect(() => {
    if (sets.length > 0 && selectedSetId === null) {
      setSelectedSetId(sets[0].id)
    }
  }, [sets, selectedSetId])

  const {
    filteredCards,
    completionPercentage,
    search,
    setSearch,
    sort,
    setSort,
    filter,
    setFilter,
    loading,
    toggleFavorite,
    ownedCount,
    totalInSet,
  } = useCollection({ setId: selectedSetId })

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'number', label: 'Number' },
    { value: 'name', label: 'Name' },
    { value: 'rarity', label: 'Rarity' },
    { value: 'recent', label: 'Recently Acquired' },
  ]

  const filterOptions: { value: FilterOption; label: string }[] = [
    { value: 'all', label: 'All Cards' },
    { value: 'owned', label: 'Owned' },
    { value: 'missing', label: 'Missing' },
    { value: 'favorites', label: 'Favorites' },
    { value: 'duplicates', label: 'Duplicates' },
  ]

  return (
    <Layout currency={stats?.currency}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="font-display text-4xl font-bold gold-text mb-2">Card Binder</h2>
          <p className="text-gray-400">
            {ownedCount}/{totalInSet} collected — {completionPercentage}% complete
          </p>
        </motion.div>

        <div className="glass-panel p-4 mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {sets.map((set) => (
              <button
                key={set.id}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedSetId === set.id
                    ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30'
                    : 'text-gray-400 hover:text-gold-300 border border-transparent'
                }`}
                onClick={() => setSelectedSetId(set.id)}
              >
                {set.name}
              </button>
            ))}
          </div>

          <div className="h-2 w-48 rounded-full bg-abyss-700 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-gold-600 to-gold-400"
              animate={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        <div className="glass-panel p-4 mb-6 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2 rounded-lg bg-abyss-700/50 border border-gold-500/10 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/30"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="px-4 py-2 rounded-lg bg-abyss-700/50 border border-gold-500/10 text-white focus:outline-none"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterOption)}
            className="px-4 py-2 rounded-lg bg-abyss-700/50 border border-gold-500/10 text-white focus:outline-none"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <motion.div
              className="w-10 h-10 border-2 border-gold-500 border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredCards.map(({ card, owned }) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <TradingCard
                  card={card}
                  isMissing={!owned}
                  duplicateCount={owned?.duplicate_count}
                  isFavorite={owned?.is_favorite}
                  onToggleFavorite={
                    owned
                      ? () => void toggleFavorite(card.id, !owned.is_favorite)
                      : undefined
                  }
                  size="sm"
                />
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredCards.length === 0 && (
          <p className="text-center text-gray-500 py-20">No cards match your filters.</p>
        )}
      </div>
    </Layout>
  )
}
