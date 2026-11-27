/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Lora', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        display: ['Playfair Display', 'Lora', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      colors: {
        brand: {
          red: '#E31B23',
          ink: '#111111',
          paper: '#FFFFFF',
          bg: '#F8F9FB',
          blush: '#FFF1F2',
          slate: '#64748B',
          sun: '#FFD84D',
        }
      }
    },
  },
  plugins: [],
}
