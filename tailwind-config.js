    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Zen Maru Gothic"', '"Hiragino Maru Gothic ProN"', 'sans-serif'],
          },
          colors: {
            pastel: {
              pink: '#FFB7C5',
              pinkLight: '#FFE4EC',
              pinkDark: '#F08098',
              lavender: '#E0BBE4',
              lavenderLight: '#F3E5F5',
              lavenderDark: '#B388EB',
              mint: '#B5EAD7',
              mintLight: '#E2F8F0',
              mintDark: '#6BCB9F',
              cream: '#FFF5BA',
              creamLight: '#FFFBE0',
              creamDark: '#F4D35E',
              bg: '#FFFDF9',
              text: '#5A4A4F',
              subtext: '#8E7B82',
            }
          },
          boxShadow: {
            'soft': '0 6px 20px -4px rgba(255, 183, 197, 0.25)',
            'card': '0 4px 14px rgba(90, 74, 79, 0.06)',
            'float': '0 10px 25px -5px rgba(240, 128, 152, 0.4)',
          }
        }
      }
    }
