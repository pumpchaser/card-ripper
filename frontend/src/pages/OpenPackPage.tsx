import { motion } from 'framer-motion'
import { useState } from 'react'

import { PackOpening } from '@/animations/PackOpening'
import { Layout } from '@/components/Layout'
import { useAppData } from '@/hooks/useAppData'
import { api } from '@/services/api'
import type { OpenedCard } from '@/types'

interface OpenPackPageProps {
  setId: number
}

export function OpenPackPage({ setId }: OpenPackPageProps) {
  const { sets, stats, refresh } = useAppData()
  const [openedCards, setOpenedCards] = useState<OpenedCard[] | null>(null)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentSet = sets.find((s) => s.id === setId)

  const handleOpen = async () => {
    setOpening(true)
    setError(null)
    try {
      const result = await api.openPack(setId)
      setOpenedCards(result.cards)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open pack')
    } finally {
      setOpening(false)
    }
  }

  const handleComplete = async () => {
    await refresh()
    setOpenedCards(null)
  }

  if (!currentSet) {
    return (
      <Layout currency={stats?.currency}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-gray-400">Loading set...</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currency={stats?.currency}>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.h2
          className="font-display text-3xl font-bold gold-text text-center mb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {currentSet.name}
        </motion.h2>
        <p className="text-center text-gray-400 mb-8">
          {currentSet.packs_owned} pack{currentSet.packs_owned !== 1 ? 's' : ''} remaining
        </p>

        {error && (
          <p className="text-center text-red-400 mb-4">{error}</p>
        )}

        {!openedCards ? (
          <div className="flex flex-col items-center gap-6">
            <motion.div
              className="w-48 h-64 rounded-2xl bg-gradient-to-br from-gold-600 via-gold-500 to-gold-700 shadow-glow-lg flex items-center justify-center border-2 border-gold-300/30"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <span className="font-display text-2xl font-bold text-abyss-900">
                {currentSet.name}
              </span>
            </motion.div>
            <button
              className="btn-gold"
              onClick={() => void handleOpen()}
              disabled={opening || currentSet.packs_owned <= 0}
            >
              {opening ? 'Opening...' : 'Rip It Open!'}
            </button>
          </div>
        ) : (
          <PackOpening
            cards={openedCards}
            setName={currentSet.name}
            onComplete={() => void handleComplete()}
          />
        )}
      </div>
    </Layout>
  )
}
