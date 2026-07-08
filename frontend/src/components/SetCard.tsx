import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

import { GameButton } from '@/components/GameButton'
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
      className="game-panel overflow-hidden group cursor-pointer"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.3 }}
    >
      {/* Portal-style artwork */}
      <div className="relative h-52 overflow-hidden">
        {set.artwork_url ? (
          <img
            src={set.artwork_url}
            alt={set.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background: 'radial-gradient(ellipse at center, #5c3d28, #1a0f0a)',
            }}
          />
        )}

        {/* Portal vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 30%, rgba(13,8,6,0.8) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-tavern-900 via-transparent to-tavern-900/30" />

        {/* Ornate corner gems */}
        {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => (
          <div
            key={corner}
            className={`absolute w-3 h-3 rounded-full ${
              corner.includes('top') ? 'top-3' : 'bottom-3'
            } ${corner.includes('left') ? 'left-3' : 'right-3'}`}
            style={{
              background: 'radial-gradient(circle at 35% 35%, #ffe08a, #d4a017)',
              boxShadow: '0 0 6px rgba(240,192,64,0.6)',
            }}
          />
        ))}

        <div className="absolute bottom-4 left-0 right-0 text-center px-4">
          <h3 className="title-epic text-xl gold-text animate-title-glow">{set.name}</h3>
          <p className="text-xs text-gold-200/60 mt-1 line-clamp-1 font-body">
            {set.description}
          </p>
        </div>
      </div>

      <div className="game-panel-inner space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Packs', value: set.packs_owned },
            { label: 'Cards', value: `${set.cards_collected}/${set.total_cards}` },
            { label: 'Done', value: `${set.completion_percentage}%` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="py-2 rounded"
              style={{
                background: 'linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
                boxShadow: 'inset 0 1px 0 rgba(255,220,150,0.05)',
              }}
            >
              <p className="text-[9px] font-display uppercase tracking-widest text-tavern-500">
                {stat.label}
              </p>
              <p className="font-display font-bold text-gold-300 text-sm">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="progress-hearth">
          <motion.div
            className="progress-hearth-fill"
            initial={{ width: 0 }}
            animate={{ width: `${set.completion_percentage}%` }}
            transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {canOpen ? (
            <Link to={`/open/${set.id}`} className="flex-1">
              <GameButton className="w-full text-center !py-2.5">
                Open Pack
              </GameButton>
            </Link>
          ) : (
            <GameButton className="flex-1 !py-2.5" disabled>
              No Packs
            </GameButton>
          )}
          <GameButton
            variant="stone"
            className="!px-4"
            onClick={() => onBuyPack(set.id)}
            disabled={buying}
          >
            {buying ? '...' : `${set.pack_price} G`}
          </GameButton>
        </div>
      </div>
    </motion.div>
  )
}
