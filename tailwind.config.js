/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nelson-GPT Warm Color Palette
        background: '#F9F9F9',
        card: '#FFFFFF',
        accent: {
          DEFAULT: '#E67E22',
          hover: '#D35400',
        },
        accentSecondary: '#27AE60',
        text: {
          primary: '#1A1A1A',
          secondary: '#555555',
        },
        border: '#E0E0E0',
        userMessage: '#F4EFEA',
        inactive: '#F4F4F4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '20px',
        'message': '18px',
      },
      boxShadow: {
        'soft': 'rgba(0,0,0,0.06) 0 2px 10px',
        'elevation': 'rgba(0,0,0,0.08) 0 4px 20px',
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out',
        'slide-up': 'slideUp 400ms cubic-bezier(0.4, 0, 0.2, 1)',
        'typing': 'typing 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        typing: {
          '0%, 60%': { opacity: '0' },
          '30%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}