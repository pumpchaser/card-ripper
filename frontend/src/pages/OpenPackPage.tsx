import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useState } from 'react'

import { PackOpening } from '@/animations/PackOpening'
import { GameButton } from '@/components/GameButton'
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
      <Layout currency={stats?.currency} cinematic>
        <div className="flex items-center justify-center h-full">
          <motion.div
            className="w-12 h-12 rounded-full"
            style={{ border: '3px solid transparent', borderTopColor: '#d4a017' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </Layout>
    )
  }

  return (
    <Layout currency={stats?.currency} cinematic={!openedCards}>
      <div className="h-full flex flex-col items-center justify-center px-4 relative">
        {/* Back button */}
        {!openedCards && (
          <Link
            to="/"
            className="absolute top-4 left-4 btn-stone text-[10px] !py-1.5 !px-3 z-20"
          >
            ← Back
          </Link>
        )}

        {!openedCards ? (
          <motion.div
            className="flex flex-col items-center gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-center">
              <h2 className="title-epic text-2xl sm:text-3xl gold-text animate-title-glow">
                {currentSet.name}
              </h2>
              <p className="text-gold-200/40 font-display text-xs uppercase tracking-[0.3em] mt-2">
                {currentSet.packs_owned} pack{currentSet.packs_owned !== 1 ? 's' : ''} remaining
              </p>
            </div>

            {error && (
              <p className="text-hearth-red-bright font-display text-sm">{error}</p>
            )}

            {/* Booster pack visual */}
            <motion.div
              className="relative cursor-pointer"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              onClick={() => !opening && currentSet.packs_owned > 0 && void handleOpen()}
            >
              {/* Pack glow */}
              <div
                className="absolute -inset-6 rounded-3xl animate-pulse-glow"
                style={{
                  background: 'radial-gradient(ellipse, rgba(240,192,64,0.15), transparent 70%)',
                }}
              />

              {/* Pack body */}
              <div
                className="relative w-52 h-72 rounded-xl overflow-hidden"
                style={{
                  background: 'linear-gradient(180deg, #5c3d28 0%, #3d2418 30%, #2d1810 70%, #1a0f0a 100%)',
                  boxShadow:
                    '0 0 0 3px #8b6508, 0 0 0 5px #1a0f0a, 0 0 0 7px #d4a017, 0 20px 60px rgba(0,0,0,0.8)',
                }}
              >
                <div className="absolute inset-0 bg-gold-shimmer bg-[length:200%_100%] animate-shimmer" />

                {/* Pack art area */}
                {currentSet.artwork_url && (
                  <img
                    src={currentSet.artwork_url}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                  />
                )}

                <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{
                      background: 'radial-gradient(circle at 35% 35%, #f0c040, #8b6508)',
                      boxShadow: '0 0 0 2px #1a0f0a, 0 0 20px rgba(240,192,64,0.4)',
                    }}
                  >
                    <span className="font-display font-bold text-tavern-900 text-xl">CR</span>
                  </div>
                  <span className="title-epic text-lg gold-text text-center">{currentSet.name}</span>
                  <span className="text-gold-200/30 text-[10px] font-display uppercase tracking-[0.2em] mt-3">
                    Booster Pack
                  </span>
                </div>

                {/* Tear line */}
                <div className="absolute top-8 left-3 right-3 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
              </div>
            </motion.div>

            <GameButton
              onClick={() => void handleOpen()}
              disabled={opening || currentSet.packs_owned <= 0}
              className="!text-base !px-12"
            >
              {opening ? 'Summoning...' : 'Open Pack!'}
            </GameButton>
          </motion.div>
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
