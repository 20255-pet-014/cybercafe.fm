/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: { phosphor: '#95ffc8', cyanlite: '#8eeaf0' },
      boxShadow: {
        glow: '0 0 50px rgba(23, 201, 184, .14)',
        screen: 'inset 0 1px 0 rgba(255,255,255,.12), 0 30px 80px rgba(0,0,0,.55)',
      },
    },
  },
  plugins: [],
}
