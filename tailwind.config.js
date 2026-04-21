/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['Space Grotesk', 'sans-serif'],
      mono: ['Space Grotesk', 'monospace'],
    },
    extend: {
      colors: {
        brand: {
          50: '#0f172a',    // deep space dark background
          100: '#1e293b',   // lighter glass backdrop
          200: '#334155',   // component border
          400: '#38bdf8',   // soft cyan
          500: '#0ea5e9',   // neon cyan (primary)
          600: '#0284c7',   // neon hover
          700: '#8b5cf6',   // neon purple accent
          800: '#7c3aed',   // deep neon purple
          900: '#f8fafc',   // vibrant text
        }
      },
      boxShadow: {
        'neon-cyan': '0 0 15px rgba(14, 165, 233, 0.4)',
        'neon-cyan-glow': '0 0 25px rgba(14, 165, 233, 0.6)',
        'neon-purple': '0 0 15px rgba(139, 92, 246, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }
    },
  },
  plugins: [],
}
