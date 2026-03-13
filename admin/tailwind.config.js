
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'glass': '#1A1F2C',
        'dark-bg': '#0B0F19',
      },
      backgroundColor: {
        'glass-dark': 'rgba(26, 31, 44, 0.8)',
      },
      backdropBlur: {
        'xl': '20px',
      },
    },
  },
  plugins: [],
}
