import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

import type { CardSet } from '@/types'

interface SetCardProps {
  set: CardSet
  onBuyPack: (setId: number) => void
  buying?: boolean
}

export function SetCard({ set, onBuyPack, buying }: SetCardProps) {
  const canOpen = set.packs_owned > 0

  return (
    <motion.div
      className="glass-panel overflow-hidden group"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative h-40 overflow-hidden">
        {set.artwork_url ? (
          <img
            src={set.artwork_url}
            alt={set.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-gold-600/20 to-abyss-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-abyss-900 via-abyss-900/40 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="font-display text-xl font-bold text-white">{set.name}</h3>
          <p className="text-sm text-gray-300 line-clamp-1">{set.description}</p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xs text-gray-500">Packs</p>
            <p className="text-lg font-semibold text-gold-300">{set.packs_owned}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Collected</p>
            <p className="text-lg font-semibold text-gold-300">
              {set.cards_collected}/{set.total_cards}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Complete</p>
            <p className="text-lg font-semibold text-gold-300">{set.completion_percentage}%</p>
          </div>
        </div>

        <div className="h-2 rounded-full bg-abyss-700 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-gold-600 to-gold-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${set.completion_percentage}%` }}
            transition={{ duration: 1, delay: 0.3 }}
          />
        </div>

        <div className="flex gap-3">
          {canOpen ? (
            <Link to={`/open/${set.id}`} className="btn-gold flex-1 text-center text-sm">
              Open Pack
            </Link>
          ) : (
            <button className="btn-gold flex-1 text-sm opacity-50 cursor-not-allowed" disabled>
              No Packs
            </button>
          )}
          <button
            className="btn-outline text-sm"
            onClick={() => onBuyPack(set.id)}
            disabled={buying}
          >
            Buy ({set.pack_price}✦)
          </button>
        </div>
      </div>
    </motion.div>
  )
}
