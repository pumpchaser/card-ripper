import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

import { GameButton } from '@/components/GameButton'
import { GameBackground } from '@/components/GameBackground'
import { useAuth } from '@/contexts/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(username, password)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="h-full relative flex items-center justify-center px-4">
      <GameBackground />
      <motion.div
        className="game-panel w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="game-panel-inner">
          <h1 className="title-epic text-2xl gold-text text-center mb-2">Welcome Back</h1>
          <p className="text-center text-gold-200/40 text-xs uppercase tracking-[0.3em] mb-6">
            Enter the tavern
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <input
              className="input-game w-full"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
            <input
              className="input-game w-full"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            {error && <p className="text-hearth-red-bright text-sm text-center">{error}</p>}

            <GameButton type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login'}
            </GameButton>
          </form>

          <p className="text-center text-sm text-tavern-500 mt-6">
            New player?{' '}
            <button
              className="text-gold-400 hover:text-gold-300 underline"
              onClick={() => navigate('/register')}
            >
              Create account
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
