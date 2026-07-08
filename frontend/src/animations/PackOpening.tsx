import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useState } from 'react'

import { GameButton } from '@/components/GameButton'
import { TradingCard } from '@/components/TradingCard'
import type { OpenedCard } from '@/types'
import { RARE_RARITIES } from '@/types'

type OpeningPhase = 'appear' | 'shake' | 'tear' | 'slide' | 'reveal' | 'complete'

interface PackOpeningProps {
  cards: OpenedCard[]
  setName: string
  onComplete: () => void
}

const RARE_PAUSE_MS = 1400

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
      const isRare =
        RARE_RARITIES.has(card.resolved_rarity) ||
        ['Ultra Rare', 'Secret Rare', 'God Rare'].includes(card.resolved_rarity)

      if (isRare) {
        setGlowingIndex(index)
        setTimeout(() => {
          setGlowingIndex(-1)
          setRevealedIndex(index)
          setTimeout(() => advanceReveal(index + 1), 900)
        }, RARE_PAUSE_MS)
      } else {
        setRevealedIndex(index)
        setTimeout(() => advanceReveal(index + 1), 350)
      }
    },
    [cards],
  )

  const handlePackClick = () => {
    if (phase === 'appear') {
      setPhase('shake')
      setTimeout(() => setPhase('tear'), 700)
      setTimeout(() => setPhase('slide'), 1400)
      setTimeout(() => {
        setPhase('reveal')
        advanceReveal(0)
      }, 2200)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-8 w-full">
      {/* Dramatic spotlight for rare reveals */}
      {glowingIndex >= 0 && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,192,64,0.15) 0%, transparent 60%)',
          }}
        />
      )}

      <AnimatePresence mode="wait">
        {phase !== 'reveal' && phase !== 'complete' && (
          <motion.div
            key="pack"
            className="relative cursor-pointer z-10"
            onClick={handlePackClick}
            initial={{ opacity: 0, scale: 0.3, y: 80 }}
            animate={
              phase === 'shake'
                ? { opacity: 1, scale: 1, y: 0, rotate: [0, -4, 4, -4, 4, -2, 2, 0] }
                : phase === 'tear'
                  ? { opacity: 1, scale: [1, 1.08, 0.7], y: 0 }
                  : phase === 'slide'
                    ? { opacity: 0, scale: 0.3, y: -120 }
                    : { opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0, scale: 0.3 }}
            transition={{ duration: phase === 'shake' ? 0.7 : 0.5 }}
          >
            <div
              className="relative w-48 h-64 rounded-xl overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #5c3d28, #1a0f0a)',
                boxShadow:
                  '0 0 0 3px #d4a017, 0 0 40px rgba(240,192,64,0.3), 0 20px 60px rgba(0,0,0,0.8)',
              }}
            >
              <div className="absolute inset-0 bg-gold-shimmer bg-[length:200%_100%] animate-shimmer" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="title-epic text-xl gold-text">{setName}</span>
                <p className="text-gold-200/40 text-[10px] font-display uppercase tracking-[0.3em] mt-3">
                  {phase === 'appear' ? 'Tap to rip open' : 'Opening...'}
                </p>
              </div>

              {phase === 'tear' && (
                <>
                  <motion.div
                    className="absolute top-0 left-0 right-0 h-10"
                    style={{
                      background: 'linear-gradient(180deg, #1a0f0a, transparent)',
                    }}
                    initial={{ y: -40 }}
                    animate={{ y: 80 }}
                    transition={{ duration: 0.5 }}
                  />
                  {/* Spark burst */}
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute top-10 left-1/2 w-1 h-1 rounded-full bg-gold-400"
                      initial={{ x: 0, y: 0, opacity: 1 }}
                      animate={{
                        x: (Math.random() - 0.5) * 120,
                        y: Math.random() * -80,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                    />
                  ))}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'reveal' || phase === 'complete') && (
        <motion.div
          className="flex flex-wrap justify-center gap-3 sm:gap-5 max-w-5xl z-10"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {cards.map((card, index) => (
            <motion.div
              key={`${card.id}-${card.slot_index}`}
              initial={{ opacity: 0, y: 80, rotateZ: -5 }}
              animate={{
                opacity: 1,
                y: 0,
                rotateZ: 0,
                scale: index === glowingIndex ? 1.15 : 1,
              }}
              transition={{
                delay: index * 0.04,
                scale: { duration: 0.3 },
              }}
              className="relative"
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
          className="z-10 flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <p className="title-epic text-lg gold-text animate-title-glow">Pack Complete!</p>
          <GameButton onClick={onComplete} className="!px-10">
            Add to Collection
          </GameButton>
        </motion.div>
      )}
    </div>
  )
}
