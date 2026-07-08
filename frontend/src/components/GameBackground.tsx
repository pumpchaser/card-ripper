import { motion } from 'framer-motion'

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + (i * 5.3) % 90}%`,
  delay: (i * 0.7) % 5,
  duration: 5 + (i % 4),
  size: 2 + (i % 3),
}))

export function GameBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Base tavern atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, #3d2418 0%, #1a0f0a 40%, #0d0806 100%)',
        }}
      />

      {/* Warm firelight from below */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1/2 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(232,93,4,0.25) 0%, transparent 70%)',
        }}
      />

      {/* Stone texture overlay */}
      <div className="absolute inset-0 bg-stone-texture opacity-60" />

      {/* Wood grain subtle */}
      <div className="absolute inset-0 bg-wood-grain opacity-30" />

      {/* Floating embers */}
      {EMBERS.map((ember) => (
        <motion.div
          key={ember.id}
          className="absolute bottom-0 rounded-full bg-ember"
          style={{
            left: ember.left,
            width: ember.size,
            height: ember.size,
            boxShadow: `0 0 ${ember.size * 3}px rgba(232,93,4,0.6)`,
          }}
          animate={{
            y: [0, -500],
            opacity: [0, 0.8, 0],
            scale: [1, 0.5],
          }}
          transition={{
            duration: ember.duration,
            delay: ember.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Vignette */}
      <div className="absolute inset-0 vignette" />
    </div>
  )
}
