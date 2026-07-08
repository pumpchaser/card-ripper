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

const rarityColors: Record<string, string> = {
  Common: 'from-gray-600 to-gray-800',
  Uncommon: 'from-green-700 to-green-900',
  Reverse: 'from-blue-600 to-indigo-800',
  Rare: 'from-purple-600 to-purple-900',
  Holo: 'from-cyan-500 to-blue-700',
  'Ultra Rare': 'from-orange-500 to-red-700',
  'Secret Rare': 'from-pink-500 to-purple-800',
  'God Rare': 'from-yellow-400 to-amber-600',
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
  const isRare = RARE_RARITIES.has(card.rarity) || card.rarity === 'Ultra Rare' || card.rarity === 'Secret Rare' || card.rarity === 'God Rare'
  const gradient = rarityColors[card.rarity] ?? 'from-gray-600 to-gray-800'

  return (
    <motion.div
      className={`relative ${sizeClasses[size]} cursor-pointer perspective-1000`}
      onClick={onClick}
      whileHover={!faceDown ? { y: -6, scale: 1.02 } : undefined}
      layout
    >
      {glowing && (
        <motion.div
          className="absolute -inset-2 rounded-2xl bg-gold-400/30 blur-xl"
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      <motion.div
        className={`relative w-full h-full rounded-xl overflow-hidden shadow-card border-2 ${
          isRare ? 'border-gold-400/50' : 'border-gold-500/10'
        } ${isMissing ? 'opacity-40 grayscale' : ''}`}
        animate={{ rotateY: faceDown ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 200 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <img
            src={card.artwork_url}
            alt={card.name}
            className="w-full h-full object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${gradient} opacity-30`} />
          <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-xs font-semibold truncate">{card.name}</p>
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-300">{card.number}</span>
              <span className="text-[10px] text-gold-300 font-medium">{card.rarity}</span>
            </div>
          </div>
          {showNew && (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-gold-500 text-abyss-900 text-[10px] font-bold">
              NEW
            </div>
          )}
          {duplicateCount && duplicateCount > 1 && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-abyss-900/80 text-gold-300 text-[10px] font-bold border border-gold-500/30">
              ×{duplicateCount}
            </div>
          )}
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 backface-hidden bg-gradient-to-br from-gold-700 via-gold-600 to-gold-800 flex items-center justify-center"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="w-3/4 h-3/4 rounded-lg border-2 border-gold-300/30 flex items-center justify-center">
            <span className="font-display text-3xl font-bold text-gold-200/60">CR</span>
          </div>
        </div>
      </motion.div>

      {onToggleFavorite && !faceDown && (
        <button
          className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-abyss-800 border border-gold-500/30 flex items-center justify-center text-sm z-10 hover:scale-110 transition-transform"
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite()
          }}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      )}
    </motion.div>
  )
}
