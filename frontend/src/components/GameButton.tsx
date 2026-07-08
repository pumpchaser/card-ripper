import { motion } from 'framer-motion'

interface GameButtonProps {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: 'gold' | 'stone'
  className?: string
  type?: 'button' | 'submit'
}

export function GameButton({
  children,
  onClick,
  disabled,
  variant = 'gold',
  className = '',
  type = 'button',
}: GameButtonProps) {
  const baseClass = variant === 'gold' ? 'btn-game' : 'btn-stone'

  return (
    <motion.button
      type={type}
      className={`${baseClass} ${className}`}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
    >
      {children}
    </motion.button>
  )
}
