import { motion } from 'framer-motion'

interface StatCardProps {
  label: string
  value: string | number
  icon: string
  delay?: number
}

export function StatCard({ label, value, icon, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      className="glass-panel p-5 flex items-center gap-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center text-2xl">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <p className="text-2xl font-bold gold-text">{value}</p>
      </div>
    </motion.div>
  )
}
