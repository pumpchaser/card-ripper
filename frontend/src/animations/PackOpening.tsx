import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'

import { TradingCard } from '@/components/TradingCard'
import type { OpenedCard } from '@/types'
import { RARE_RARITIES } from '@/types'

type OpeningPhase =
  | 'idle'
  | 'appear'
  | 'shake'
  | 'tear'
  | 'slide'
  | 'reveal'
  | 'complete'

interface PackOpeningProps {
  cards: OpenedCard[]
  setName: string
  onComplete: () => void
}

const RARE_PAUSE_MS = 1200

export function PackOpening({ cards, setName, onComplete }: PackOpeningProps) {
  const [phase, setPhase] = useState<OpeningPhase>('appear')
  const [revealedIndex, setRevealedIndex] = useState(-1)
  const [glowingIndex, setGlowingIndex] = useState(-1)

  const advanceReveal = useCallback(
    (index: number) => {
      if (index >= cards.length) {
        setPhase('complete')
        return
      }

      const card = cards[index]
      const isRare = RARE_RARITIES.has(card.resolved_rarity) ||
        ['Ultra Rare', 'Secret Rare', 'God Rare'].includes(card.resolved_rarity)

      if (isRare) {
        setGlowingIndex(index)
        setTimeout(() => {
          setGlowingIndex(-1)
          setRevealedIndex(index)
          setTimeout(() => advanceReveal(index + 1), isRare ? 800 : 400)
        }, RARE_PAUSE_MS)
      } else {
        setRevealedIndex(index)
        setTimeout(() => advanceReveal(index + 1), 400)
      }
    },
    [cards],
  )

  const handlePackClick = () => {
    if (phase === 'appear') {
      setPhase('shake')
      setTimeout(() => setPhase('tear'), 600)
      setTimeout(() => setPhase('slide'), 1200)
      setTimeout(() => {
        setPhase('reveal')
        advanceReveal(0)
      }, 2000)
    }
  }

  return (
    <div className="flex flex-col items-center min-h-[70vh] justify-center gap-8">
      <AnimatePresence mode="wait">
        {phase !== 'reveal' && phase !== 'complete' && (
          <motion.div
            key="pack"
            className="relative cursor-pointer"
            onClick={handlePackClick}
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={
              phase === 'shake'
                ? { opacity: 1, scale: 1, y: 0, rotate: [0, -3, 3, -3, 3, 0] }
                : phase === 'tear'
                  ? { opacity: 1, scale: [1, 1.05, 0.8], y: 0 }
                  : phase === 'slide'
                    ? { opacity: 0, scale: 0.5, y: -100 }
                    : { opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: phase === 'shake' ? 0.6 : 0.5 }}
          >
            <div className="w-48 h-64 rounded-2xl bg-gradient-to-br from-gold-600 via-gold-500 to-gold-700 shadow-glow-lg flex flex-col items-center justify-center border-2 border-gold-300/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gold-shimmer bg-[length:200%_100%] animate-shimmer" />
              <span className="font-display text-2xl font-bold text-abyss-900 z-10">{setName}</span>
              <p className="text-abyss-900/60 text-sm mt-2 z-10">
                {phase === 'appear' ? 'Tap to open' : 'Opening...'}
              </p>
              {phase === 'tear' && (
                <motion.div
                  className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-abyss-900/60 to-transparent"
                  initial={{ y: -32 }}
                  animate={{ y: 64 }}
                  transition={{ duration: 0.4 }}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'reveal' || phase === 'complete') && (
        <motion.div
          className="flex flex-wrap justify-center gap-4 max-w-4xl"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {cards.map((card, index) => (
            <motion.div
              key={`${card.id}-${card.slot_index}`}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <TradingCard
                card={card}
                faceDown={index > revealedIndex}
                glowing={index === glowingIndex}
                showNew={card.is_new && index <= revealedIndex}
                size="sm"
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {phase === 'complete' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button className="btn-gold" onClick={onComplete}>
            Add to Collection
          </button>
        </motion.div>
      )}
    </div>
  )
}
