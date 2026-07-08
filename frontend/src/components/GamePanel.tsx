interface GamePanelProps {
  children: React.ReactNode
  className?: string
  title?: string
}

export function GamePanel({ children, className = '', title }: GamePanelProps) {
  return (
    <div className={`game-panel ${className}`}>
      {title && (
        <div className="relative px-5 pt-4 pb-0">
          <h3 className="title-epic text-gold-300 text-sm text-center">{title}</h3>
          <div className="mt-2 h-px bg-gradient-to-r from-transparent via-gold-600/40 to-transparent" />
        </div>
      )}
      <div className="game-panel-inner">{children}</div>
    </div>
  )
}
