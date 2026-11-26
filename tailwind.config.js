/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        fredoka: ['Fredoka', 'ui-rounded', 'Nunito', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: 'var(--color-primary)',
          violet: 'var(--color-violet)',
          yellow: 'var(--color-yellow)',
          coral: 'var(--color-coral)',
          blue: 'var(--color-blue)',
          green: 'var(--color-green)',
          bg: 'var(--color-bg)',
          text: 'var(--color-text)',
          muted: 'var(--color-text-muted)',
          'muted-strong': 'var(--color-text-muted-strong)',
          'primary-ink': 'var(--color-primary-ink)',
          'coral-ink': 'var(--color-coral-ink)',
          'blue-ink': 'var(--color-blue-ink)',
          'green-ink': 'var(--color-green-ink)',
          'yellow-ink': 'var(--color-yellow-ink)',
          border: 'var(--color-border)',
          disabled: 'var(--color-disabled)',
        },
        tint: {
          primary: 'var(--tint-primary)',
          violet: 'var(--tint-violet)',
          yellow: 'var(--tint-yellow)',
          coral: 'var(--tint-coral)',
          blue: 'var(--tint-blue)',
          green: 'var(--tint-green)',
        },
      },
      boxShadow: {
        sticker: '0 6px 0 rgba(51,51,68,0.12)',
        'sticker-hover': '0 8px 0 rgba(51,51,68,0.16)',
        'btn-press': '0 4px 0 rgba(51,51,68,0.20)',
        'btn-pressed': '0 1px 0 rgba(51,51,68,0.20)',
        'teacher-card': '0 1px 2px rgba(51,51,68,0.08)',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-5px)' },
          '80%': { transform: 'translateX(5px)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceOnce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-12px) scale(1.08)' },
          '70%': { transform: 'translateY(-4px)' },
        },
        floatUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '30%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(-14px)', opacity: '1' },
        },
      },
      animation: {
        wiggle: 'wiggle 280ms ease-in-out',
        'pop-in': 'popIn 160ms ease-out',
        'bounce-once': 'bounceOnce 500ms ease-out',
        'float-up': 'floatUp 500ms ease-out',
      },
    },
  },
  plugins: [],
}
