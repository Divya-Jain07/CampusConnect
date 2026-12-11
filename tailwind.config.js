/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7EF',
        shell: '#FBF8F0',
        line: '#E7E1D2',
        ink: '#152521',
        muted: '#5C6B65',
        teal: {
          950: '#04241F',
          900: '#073229',
          800: '#0C4438',
          700: '#0F5747',
          600: '#166D58',
          500: '#1E8468',
        },
        gold: '#DDAF62',
        mint: '#E6F0E8',
        sand: '#FAEFD8',
        blush: '#FAE8EB',
        lilac: '#ECE8FA',
        sky: '#E8EFF7',
        stone: '#F0EBE0',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 40px -28px rgba(9, 55, 45, 0.45)',
        card: '0 1px 2px rgba(9, 55, 45, 0.04), 0 12px 30px -24px rgba(9, 55, 45, 0.35)',
        lift: '0 24px 48px -30px rgba(9, 55, 45, 0.55)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.3s ease-out both',
      },
    },
  },
  plugins: [],
}
