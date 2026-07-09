/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#020617",
          "bg-sec": "#050816",
          card: "#0F172A",
          cyan: "#00E5FF",
          purple: "#8B5CF6",
          danger: "#FF1744",
          success: "#00FF88",
          warning: "#F59E0B",
          border: "#1E293B",
          glow: "rgba(0, 229, 255, 0.15)",
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Space Grotesk", "sans-serif"],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
        'cyber-glow': 'cyberGlow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        cyberGlow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 229, 255, 0.2), 0 0 10px rgba(0, 229, 255, 0.1)' },
          '100%': { boxShadow: '0 0 15px rgba(0, 229, 255, 0.5), 0 0 25px rgba(0, 229, 255, 0.2)' },
        }
      }
    },
  },
  plugins: [],
}
