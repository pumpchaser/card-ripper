import { motion } from 'framer-motion'
import { useState } from 'react'

import { Layout } from '@/components/Layout'
import { SetCard } from '@/components/SetCard'
import { StatCard } from '@/components/StatCard'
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
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            className="w-12 h-12 border-2 border-gold-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-red-400">{error}</p>
          <button className="btn-outline" onClick={() => void refresh()}>
            Retry
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currency={stats?.currency}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="font-display text-4xl font-bold gold-text mb-2">
            Booster Pack Hall
          </h2>
          <p className="text-gray-400">Choose a set and rip open some packs</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard label="Currency" value={stats?.currency ?? 0} icon="✦" delay={0} />
          <StatCard label="Packs Owned" value={stats?.total_packs_owned ?? 0} icon="📦" delay={0.1} />
          <StatCard label="Total Cards" value={stats?.total_cards ?? 0} icon="🃏" delay={0.2} />
          <StatCard
            label="Unique Cards"
            value={stats?.unique_cards ?? 0}
            icon="⭐"
            delay={0.3}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sets.map((set) => (
            <SetCard
              key={set.id}
              set={set}
              onBuyPack={handleBuyPack}
              buying={buyingSetId === set.id}
            />
          ))}
        </div>
      </div>
    </Layout>
  )
}
