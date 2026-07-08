import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

import { GamePanel } from '@/components/GamePanel'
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
    { value: 'recent', label: 'Recent' },
  ]

  const filterOptions: { value: FilterOption; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'owned', label: 'Owned' },
    { value: 'missing', label: 'Missing' },
    { value: 'favorites', label: 'Favorites' },
    { value: 'duplicates', label: 'Duplicates' },
  ]

  return (
    <Layout currency={stats?.currency}>
      <div className="px-4 sm:px-8 py-6 max-w-7xl mx-auto">
        {/* Title */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="title-epic text-3xl sm:text-4xl gold-text mb-1">Your Tome</h2>
          <p className="text-gold-200/40 font-display text-xs uppercase tracking-[0.3em]">
            {ownedCount} of {totalInSet} collected — {completionPercentage}% complete
          </p>
        </motion.div>

        {/* Set tabs + progress */}
        <GamePanel className="mb-5">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {sets.map((set) => (
                <button
                  key={set.id}
                  className={`px-4 py-2 rounded font-display text-xs uppercase tracking-wider transition-all ${
                    selectedSetId === set.id
                      ? 'text-gold-200'
                      : 'text-tavern-500 hover:text-gold-400'
                  }`}
                  style={
                    selectedSetId === set.id
                      ? {
                          background: 'linear-gradient(180deg, rgba(212,160,23,0.2), rgba(139,101,8,0.1))',
                          boxShadow: 'inset 0 0 8px rgba(240,192,64,0.1), 0 0 0 1px rgba(212,160,23,0.3)',
                        }
                      : undefined
                  }
                  onClick={() => setSelectedSetId(set.id)}
                >
                  {set.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-display text-xs text-gold-400">{completionPercentage}%</span>
              <div className="progress-hearth w-36">
                <motion.div
                  className="progress-hearth-fill"
                  animate={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </GamePanel>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-game flex-1 min-w-[180px]"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="input-game"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                className={`px-3 py-2 rounded text-[10px] font-display uppercase tracking-wider transition-all ${
                  filter === opt.value
                    ? 'text-gold-200'
                    : 'text-tavern-500 hover:text-gold-400'
                }`}
                style={
                  filter === opt.value
                    ? {
                        background: 'linear-gradient(180deg, rgba(212,160,23,0.15), rgba(0,0,0,0.2))',
                        boxShadow: '0 0 0 1px rgba(212,160,23,0.3)',
                      }
                    : undefined
                }
                onClick={() => setFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card grid — binder layout */}
        {loading ? (
          <div className="flex justify-center py-24">
            <motion.div
              className="w-12 h-12 rounded-full"
              style={{
                border: '3px solid transparent',
                borderTopColor: '#d4a017',
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        ) : (
          <div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 p-4 rounded-lg"
            style={{
              background:
                'linear-gradient(180deg, rgba(45,24,16,0.4) 0%, rgba(26,15,10,0.6) 100%)',
              boxShadow: 'inset 0 2px 12px rgba(0,0,0,0.4), 0 0 0 1px rgba(139,101,8,0.2)',
            }}
          >
            {filteredCards.map(({ card, owned }, i) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.02, 0.5) }}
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
          <p className="text-center text-tavern-500 font-display text-sm uppercase tracking-widest py-20">
            No cards found
          </p>
        )}
      </div>
    </Layout>
  )
}
