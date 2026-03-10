/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#00ADB5',
          400: '#33BDC4',
          500: '#00ADB5',
          600: '#008288',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        dark: {
          900: '#222831',
          800: '#222831',
          700: '#393E46',
          600: '#393E46',
          500: '#0f3460',
        },
        accent: {
          purple: '#00ADB5',
          pink: '#00ADB5',
          cyan: '#06b6d4',
          green: '#10b981',
          amber: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Geist', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #222831 0%, #393E46 50%, #393E46 100%)',
        'card-gradient': 'linear-gradient(145deg, rgba(238, 238, 238,0.06) 0%, rgba(238, 238, 238,0.02) 100%)',
        'mesh-gradient': 'radial-gradient(at 40% 20%, hsla(228,80%,50%,0.12) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(260,80%,50%,0.08) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(200,80%,50%,0.08) 0px, transparent 50%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-in-left': 'slideInLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 2s infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
        'gradient-shift': 'gradientShift 8s ease infinite',
        'spin-slow': 'spin 8s linear infinite',
        'border-glow': 'borderGlow 3s ease-in-out infinite',
        'count-up': 'countUp 0.6s ease-out forwards',
        'text-reveal': 'textReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-12px)', maxHeight: '0' },
          to: { opacity: '1', transform: 'translateY(0)', maxHeight: '500px' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.9)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          from: { backgroundPosition: '-200% 0' },
          to: { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        borderGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0, 173, 181,0.3), inset 0 0 8px rgba(0, 173, 181,0.05)' },
          '50%': { boxShadow: '0 0 20px rgba(0, 173, 181,0.5), inset 0 0 20px rgba(0, 173, 181,0.1)' },
        },
        countUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        textReveal: {
          from: { opacity: '0', transform: 'translateY(16px)', filter: 'blur(8px)' },
          to: { opacity: '1', transform: 'translateY(0)', filter: 'blur(0)' },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 24px rgba(0, 173, 181,0.35)',
        'glow-purple': '0 0 24px rgba(0, 173, 181,0.35)',
        'glow-cyan': '0 0 24px rgba(0, 173, 181,0.35)',
        'glow-sm': '0 0 12px rgba(0, 173, 181,0.2)',
        'card': '0 4px 32px rgba(0,0,0,0.5)',
        'card-hover': '0 12px 48px rgba(0,0,0,0.6), 0 0 24px rgba(0, 173, 181,0.15)',
        'inner-glow': 'inset 0 1px 0 rgba(238, 238, 238,0.06)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      backdropBlur: {
        'xs': '2px',
        '2xl': '40px',
        '3xl': '64px',
      },
    },
  },
  plugins: [],
}
