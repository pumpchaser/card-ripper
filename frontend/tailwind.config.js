/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fff9e6',
          100: '#ffefb8',
          200: '#ffe08a',
          300: '#ffd15c',
          400: '#f0c040',
          500: '#d4a017',
          600: '#b8860b',
          700: '#8b6508',
          800: '#5c4305',
          900: '#2e2203',
        },
        tavern: {
          950: '#0d0806',
          900: '#1a0f0a',
          800: '#2d1810',
          700: '#3d2418',
          600: '#4a3020',
          500: '#5c3d28',
        },
        hearth: {
          red: '#8b1a1a',
          'red-bright': '#c43030',
          ember: '#e85d04',
          stone: '#3a3a48',
          'stone-light': '#5a5a6a',
        },
        abyss: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a26',
          600: '#242433',
          500: '#2e2e40',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(212, 160, 23, 0.35)',
        'glow-lg': '0 0 60px rgba(240, 192, 64, 0.5)',
        card: '0 12px 40px rgba(0, 0, 0, 0.6)',
        'btn-raised':
          '0 4px 0 #5c4305, 0 6px 12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.25)',
        'btn-pressed': '0 1px 0 #5c4305, inset 0 2px 6px rgba(0,0,0,0.4)',
        'panel-ornate':
          '0 0 0 2px #8b6508, 0 0 0 4px #1a0f0a, 0 0 0 6px #b8860b, 0 16px 48px rgba(0,0,0,0.7)',
        'card-frame':
          '0 0 0 3px #b8860b, 0 0 0 5px #1a0f0a, 0 0 0 7px #d4a017, 0 8px 24px rgba(0,0,0,0.8)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gold-shimmer':
          'linear-gradient(110deg, transparent 25%, rgba(240,192,64,0.2) 50%, transparent 75%)',
        'wood-grain':
          'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
        'stone-texture':
          'radial-gradient(ellipse at 30% 20%, rgba(90,90,106,0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(0,0,0,0.2) 0%, transparent 50%)',
      },
      animation: {
        shimmer: 'shimmer 3s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        ember: 'ember 6s ease-in-out infinite',
        'ember-slow': 'ember 9s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'title-glow': 'title-glow 3s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { backgroundPosition: '200% 0' },
          '50%': { backgroundPosition: '-200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        ember: {
          '0%, 100%': { transform: 'translateY(0) scale(1)', opacity: '0.6' },
          '50%': { transform: 'translateY(-30px) scale(0.8)', opacity: '0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(240,192,64,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(240,192,64,0.6)' },
        },
        'title-glow': {
          '0%, 100%': { textShadow: '0 0 20px rgba(240,192,64,0.4)' },
          '50%': { textShadow: '0 0 40px rgba(240,192,64,0.8), 0 0 60px rgba(232,93,4,0.3)' },
        },
      },
    },
  },
  plugins: [],
}
