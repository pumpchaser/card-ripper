import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

interface LayoutProps {
  children: React.ReactNode
  currency?: number
}

export function Layout({ children, currency }: LayoutProps) {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/collection', label: 'Collection' },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b border-gold-500/10 bg-abyss-900/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-gold-500 to-gold-700 flex items-center justify-center shadow-glow"
              whileHover={{ rotate: 5, scale: 1.05 }}
            >
              <span className="text-abyss-900 font-display font-bold text-lg">CR</span>
            </motion.div>
            <div>
              <h1 className="font-display text-xl font-bold gold-text">Card Ripper</h1>
              <p className="text-xs text-gold-500/50">Pack Opening Simulator</p>
            </div>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-gold-500/15 text-gold-300'
                    : 'text-gray-400 hover:text-gold-300 hover:bg-gold-500/5'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {currency !== undefined && (
            <motion.div
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-abyss-700/50 border border-gold-500/20"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <span className="text-gold-400 text-lg">✦</span>
              <span className="font-semibold text-gold-300">{currency.toLocaleString()}</span>
            </motion.div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-gold-500/5 py-6 text-center text-sm text-gray-500">
        Card Ripper — Data-driven pack opening simulator
      </footer>
    </div>
  )
}
