/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        hud: {
          bg: '#030712',
          cyan: '#00F0FF',
          amber: '#FFB800',
          panel: '#0A1628',
          border: '#1A2A4A',
        },
      },
    },
  },
  plugins: [],
};
