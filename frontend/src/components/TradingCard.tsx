import { motion } from 'framer-motion'

import type { Card } from '@/types'
import { RARE_RARITIES } from '@/types'

interface TradingCardProps {
  card: Card
  faceDown?: boolean
  glowing?: boolean
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  showNew?: boolean
  duplicateCount?: number
  isFavorite?: boolean
  onToggleFavorite?: () => void
  isMissing?: boolean
}

const sizeClasses = {
  sm: 'w-28 h-40',
  md: 'w-44 h-64',
  lg: 'w-56 h-80',
}

const rarityGemColors: Record<string, string> = {
  Common: '#9e9e9e',
  Uncommon: '#4caf50',
  Reverse: '#42a5f5',
  Rare: '#ab47bc',
  Holo: '#26c6da',
  'Ultra Rare': '#ff7043',
  'Secret Rare': '#ec407a',
  'God Rare': '#ffd54f',
}

export function TradingCard({
  card,
  faceDown = false,
  glowing = false,
  size = 'md',
  onClick,
  showNew,
  duplicateCount,
  isFavorite,
  onToggleFavorite,
  isMissing,
}: TradingCardProps) {
  const isRare =
    RARE_RARITIES.has(card.rarity) ||
    ['Ultra Rare', 'Secret Rare', 'God Rare'].includes(card.rarity)
  const gemColor = rarityGemColors[card.rarity] ?? '#9e9e9e'

  return (
    <motion.div
      className={`relative ${sizeClasses[size]} cursor-pointer`}
      onClick={onClick}
      whileHover={!faceDown && !isMissing ? { y: -8, scale: 1.05 } : undefined}
      layout
      style={{ perspective: 1000 }}
    >
      {/* Rare glow aura */}
      {glowing && (
        <motion.div
          className="absolute -inset-4 rounded-2xl"
          style={{ background: `radial-gradient(circle, ${gemColor}40, transparent 70%)` }}
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}

      <motion.div
        className={`relative w-full h-full rounded-lg overflow-hidden ${
          isRare ? 'card-frame-rare' : 'card-frame'
        } ${isMissing ? 'opacity-30 grayscale' : ''}`}
        animate={{ rotateY: faceDown ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 180 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front face */}
        <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
          {/* Artwork */}
          <img
            src={card.artwork_url}
            alt={card.name}
            className="w-full h-full object-cover"
            draggable={false}
          />

          {/* Darken edges */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)',
            }}
          />

          {/* Rarity gem (top center) */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${gemColor}, ${gemColor}88)`,
                boxShadow: `0 0 8px ${gemColor}80, inset 0 -1px 2px rgba(0,0,0,0.3)`,
              }}
            >
              <div className="w-2 h-2 rounded-full bg-white/30" />
            </div>
          </div>

          {/* Nameplate */}
          <div
            className="absolute bottom-0 left-0 right-0 px-2 py-1.5"
            style={{
              background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.85))',
            }}
          >
            <p className="text-[10px] font-display font-bold text-gold-200 truncate text-center tracking-wide">
              {card.name}
            </p>
            <div className="flex justify-between items-center mt-0.5">
              <span className="text-[8px] text-tavern-500">{card.number}</span>
              <span
                className="text-[8px] font-bold uppercase"
                style={{ color: gemColor }}
              >
                {card.rarity}
              </span>
            </div>
          </div>

          {/* NEW badge */}
          {showNew && (
            <motion.div
              className="absolute top-7 right-1 px-1.5 py-0.5 rounded font-display font-bold text-[8px] text-tavern-900"
              style={{
                background: 'linear-gradient(180deg, #ffe08a, #d4a017)',
                boxShadow: '0 0 8px rgba(240,192,64,0.6)',
              }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              NEW!
            </motion.div>
          )}

          {/* Duplicate count */}
          {duplicateCount !== undefined && duplicateCount > 1 && (
            <div
              className="absolute top-7 left-1 w-5 h-5 rounded-full flex items-center justify-center font-display font-bold text-[9px] text-gold-200"
              style={{
                background: 'linear-gradient(180deg, #3d2418, #1a0f0a)',
                boxShadow: '0 0 0 1px #8b6508',
              }}
            >
              {duplicateCount}
            </div>
          )}
        </div>

        {/* Back face */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(135deg, #5c3d28 0%, #3d2418 30%, #2d1810 60%, #1a0f0a 100%)',
          }}
        >
          {/* Ornate card back pattern */}
          <div
            className="w-[80%] h-[85%] rounded flex items-center justify-center"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(212,160,23,0.08) 0deg 30deg, transparent 30deg 60deg)',
              boxShadow: 'inset 0 0 0 2px rgba(212,160,23,0.3), inset 0 0 20px rgba(0,0,0,0.5)',
            }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #f0c040, #8b6508)',
                boxShadow: '0 0 0 2px #1a0f0a, 0 0 12px rgba(240,192,64,0.3)',
              }}
            >
              <span className="font-display font-bold text-tavern-900 text-lg">CR</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Favorite star */}
      {onToggleFavorite && !faceDown && !isMissing && (
        <motion.button
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs z-10"
          style={{
            background: isFavorite
              ? 'radial-gradient(circle, #ffe08a, #d4a017)'
              : 'linear-gradient(180deg, #3d2418, #1a0f0a)',
            boxShadow: '0 0 0 1px #8b6508, 0 2px 4px rgba(0,0,0,0.5)',
          }}
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite()
          }}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        >
          {isFavorite ? '★' : '☆'}
        </motion.button>
      )}
    </motion.div>
  )
}
