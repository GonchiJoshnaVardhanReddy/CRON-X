/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Soft light gradient background / shell
        background: '#f5f7ff',
        surface: '#ffffff',
        // Primary: blue / indigo like sidebar highlight and buttons
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        // Neutral scale for text and subtle borders on light backgrounds
        secondary: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2933',
          900: '#111827',
        },
        accent: {
          safe: '#22c55e',     // green "System Active" chip
          critical: '#ef4444', // red alert / error
        },
      },
      boxShadow: {
        // Softer shadows suitable for light cards
        card: '0 18px 45px rgba(15,23,42,0.08)',
        soft: '0 8px 24px rgba(15,23,42,0.06)',
        glow: '0 0 25px rgba(129,140,248,0.35)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
