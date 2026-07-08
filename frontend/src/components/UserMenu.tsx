import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { CoinDisplay } from '@/components/CoinDisplay'
import { useAuth } from '@/contexts/AuthContext'

export function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  if (!user) return null

  return (
    <div className="relative flex items-center gap-3">
      <CoinDisplay amount={user.current_balance} />

      <button
        className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-all hover:bg-white/5"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          boxShadow: open ? 'inset 0 0 8px rgba(240,192,64,0.15)' : undefined,
        }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-xs text-tavern-900"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #f0c040, #8b6508)',
            boxShadow: '0 0 0 2px #1a0f0a',
          }}
        >
          {user.username.slice(0, 2).toUpperCase()}
        </div>
        <span className="hidden sm:block font-display text-sm text-gold-300">{user.username}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute right-0 top-full mt-2 game-panel min-w-[180px] z-50"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <div className="game-panel-inner !p-3 space-y-2">
              <div className="px-2 py-1">
                <p className="font-display text-gold-300 text-sm">{user.username}</p>
                <p className="text-[10px] text-tavern-500 truncate">{user.email}</p>
              </div>
              <div className="h-px bg-gradient-to-r from-transparent via-gold-600/30 to-transparent" />
              <button
                className="btn-stone w-full !text-[10px]"
                onClick={() => {
                  setOpen(false)
                  logout()
                }}
              >
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
