import { motion } from 'framer-motion'
import { useState } from 'react'

import { GameButton } from '@/components/GameButton'
import { Layout } from '@/components/Layout'
import { SetCard } from '@/components/SetCard'
import { ResourceOrb } from '@/components/StatCard'
import { useAppData } from '@/hooks/useAppData'
import { api } from '@/services/api'

export function HomePage() {
  const { sets, stats, loading, error, refresh } = useAppData()
  const [buyingSetId, setBuyingSetId] = useState<number | null>(null)

  const handleBuyPack = async (setId: number) => {
    setBuyingSetId(setId)
    try {
      await api.buyPack(setId)
      await refresh()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Purchase failed')
    } finally {
      setBuyingSetId(null)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <motion.div
            className="w-16 h-16 rounded-full"
            style={{
              border: '3px solid transparent',
              borderTopColor: '#d4a017',
              borderRightColor: '#d4a017',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="font-display text-gold-400/60 text-sm uppercase tracking-widest animate-pulse">
            Entering the tavern...
          </p>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full gap-6">
          <p className="text-hearth-red-bright font-display">{error}</p>
          <GameButton onClick={() => void refresh()}>Try Again</GameButton>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currency={stats?.currency}>
      <div className="px-4 sm:px-8 py-6 max-w-6xl mx-auto">
        {/* Title banner */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="title-epic text-3xl sm:text-5xl gold-text animate-title-glow mb-2">
            Pack Shop
          </h2>
          <p className="text-gold-200/40 font-display text-xs uppercase tracking-[0.3em]">
            Choose your expansion
          </p>
        </motion.div>

        {/* Resource orbs */}
        <div className="flex justify-center gap-8 sm:gap-12 mb-10">
          <ResourceOrb label="Gold" value={stats?.currency ?? 0} icon="🪙" color="gold" delay={0} />
          <ResourceOrb label="Packs" value={stats?.total_packs_owned ?? 0} icon="📦" color="blue" delay={0.1} />
          <ResourceOrb label="Cards" value={stats?.total_cards ?? 0} icon="🃏" color="green" delay={0.2} />
          <ResourceOrb label="Unique" value={stats?.unique_cards ?? 0} icon="✦" color="purple" delay={0.3} />
        </div>

        {/* Set portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {sets.map((set, i) => (
            <motion.div
              key={set.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.15 }}
            >
              <SetCard
                set={set}
                onBuyPack={handleBuyPack}
                buying={buyingSetId === set.id}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
