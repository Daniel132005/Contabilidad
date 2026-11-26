/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Redefinición de slate hacia escala de grises neutros cálidos, arena y carbón
        slate: {
          50: '#FAF7F2',   // Marfil limpio cálido
          100: '#F2ECE1',  // Beige cálido suave
          200: '#E2D9C8',  // Borde arena sutil
          300: '#DFD5C3',  // Arena medio
          400: '#B5AFA6',  // Gris cálido suave
          500: '#7C766C',  // Gris cálido medio
          600: '#5C626A',  // Gris piedra cálido
          700: '#454B52',  // Carbón suave
          800: '#2B333D',  // Carbón medio
          900: '#1E242B',  // Tinta carbón profundo
          950: '#14181D',  // Carbón oscuro
        },
        // Reemplazo de tonos azules/fríos por acentos sobrios verde bosque y terracota
        primary: {
          50: '#E8F2EC',
          100: '#D1E6DB',
          500: '#1F5E4B',
          600: '#184B3C',
          700: '#12392E',
        },
        forest: {
          50: '#E8F2EC',
          100: '#D1E6DB',
          500: '#1F5E4B',
          600: '#184B3C',
          700: '#12392E',
        },
        terracotta: {
          50: '#FAF0EA',
          100: '#F5E1D5',
          500: '#8C4A27',
          600: '#753C1F',
          700: '#5E2F18',
        },
      }
    },
  },
  plugins: [],
}
