import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

import { CoinDisplay } from '@/components/CoinDisplay'
import { GameBackground } from '@/components/GameBackground'

interface LayoutProps {
  children: React.ReactNode
  currency?: number
  cinematic?: boolean
}

const NAV_ITEMS = [
  { path: '/', label: 'Shop', icon: '🏪' },
  { path: '/collection', label: 'Collection', icon: '📖' },
]

export function Layout({ children, currency, cinematic = false }: LayoutProps) {
  const location = useLocation()

  return (
    <div className="h-full flex flex-col relative">
      <GameBackground />

      {/* Top HUD bar */}
      {!cinematic && (
        <header className="relative z-50 flex-shrink-0">
          <div className="flex items-center justify-between px-6 py-3">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <motion.div
                className="w-11 h-11 rounded-full flex items-center justify-center"
                style={{
                  background: 'radial-gradient(circle at 35% 35%, #f0c040, #b8860b)',
                  boxShadow: '0 0 0 2px #8b6508, 0 0 0 4px #1a0f0a, 0 4px 12px rgba(0,0,0,0.6)',
                }}
                whileHover={{ scale: 1.08, rotate: 5 }}
              >
                <span className="font-display font-bold text-tavern-900 text-sm">CR</span>
              </motion.div>
              <div className="hidden sm:block">
                <h1 className="title-epic text-lg gold-text leading-tight">Card Ripper</h1>
              </div>
            </Link>

            {/* Center nav */}
            <nav className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-game-btn ${active ? 'active' : ''}`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span
                      className={`text-[10px] font-display uppercase tracking-wider ${
                        active ? 'text-gold-300' : 'text-tavern-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                )
              })}
            </nav>

            {/* Currency */}
            {currency !== undefined && <CoinDisplay amount={currency} />}
          </div>

          {/* Ornate divider */}
          <div className="h-px mx-6 bg-gradient-to-r from-transparent via-gold-600/30 to-transparent" />
        </header>
      )}

      {/* Main game viewport */}
      <main className={`flex-1 relative z-10 ${cinematic ? 'h-full' : 'game-scroll'}`}>
        {children}
      </main>
    </div>
  )
}
