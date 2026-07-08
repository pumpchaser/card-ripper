import { motion } from 'framer-motion'

interface ResourceOrbProps {
  label: string
  value: string | number
  icon: string
  delay?: number
  color?: 'gold' | 'blue' | 'green' | 'purple'
}

const orbColors = {
  gold: 'radial-gradient(circle at 35% 35%, #ffe08a, #d4a017 60%, #8b6508)',
  blue: 'radial-gradient(circle at 35% 35%, #7ec8e3, #2980b9 60%, #1a5276)',
  green: 'radial-gradient(circle at 35% 35%, #82e0aa, #27ae60 60%, #1e8449)',
  purple: 'radial-gradient(circle at 35% 35%, #d7bde2, #8e44ad 60%, #6c3483)',
}

export function ResourceOrb({ label, value, icon, delay = 0, color = 'gold' }: ResourceOrbProps) {
  return (
    <motion.div
      className="flex flex-col items-center gap-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <div className="relative">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
          style={{
            background: orbColors[color],
            boxShadow:
              '0 0 0 2px #1a0f0a, 0 0 0 4px rgba(139,101,8,0.5), 0 4px 12px rgba(0,0,0,0.5), inset 0 -3px 6px rgba(0,0,0,0.2)',
          }}
        >
          {icon}
        </div>
        <div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full min-w-[2.5rem] text-center"
          style={{
            background: 'linear-gradient(180deg, #3d2418, #1a0f0a)',
            boxShadow: '0 0 0 1px #8b6508, 0 2px 6px rgba(0,0,0,0.5)',
          }}
        >
          <span className="font-display font-bold text-gold-300 text-xs">
            {value}
          </span>
        </div>
      </div>
      <span className="text-[10px] font-display uppercase tracking-widest text-tavern-500 mt-2">
        {label}
      </span>
    </motion.div>
  )
}
