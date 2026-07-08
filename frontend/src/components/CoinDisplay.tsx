import { motion } from 'framer-motion'

interface CoinDisplayProps {
  amount: number
}

export function CoinDisplay({ amount }: CoinDisplayProps) {
  return (
    <motion.div
      className="coin-display"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
    >
      <div className="relative w-7 h-7">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #ffe08a, #d4a017 60%, #8b6508)',
            boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.5)',
          }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-tavern-900">
          G
        </span>
      </div>
      <span className="font-display font-bold text-gold-300 text-lg min-w-[3ch] text-right">
        {amount.toLocaleString()}
      </span>
    </motion.div>
  )
}
