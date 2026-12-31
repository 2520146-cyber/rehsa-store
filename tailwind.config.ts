import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        blush: { DEFAULT: "#F5E9E6", 2: "#FAF3F1", 3: "#EFE0DB" },
        rose: { DEFAULT: "#D9B8B0", 2: "#E8D3CD" },
        taupe: { DEFAULT: "#C49A8B", 2: "#D8BCAF" },
        gold: { DEFAULT: "#C5A46D", 2: "#D6BC8A", 3: "#A98A57" },
        mocha: { DEFAULT: "#49332F", 2: "#5E463F" },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jost)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: {
        eyebrow: "0.42em",
        nav: "0.24em",
      },
      keyframes: {
        riseUp: { to: { transform: "none" } },
        fadeUp: { to: { opacity: "1", transform: "none" } },
        marq: { to: { transform: "translateX(-50%)" } },
        shimmer: { to: { transform: "translateX(100%)" } },
      },
      animation: {
        riseUp: "riseUp 1.1s cubic-bezier(.22,1,.36,1) forwards",
        fadeUp: "fadeUp 1.1s cubic-bezier(.22,1,.36,1) forwards",
        marq: "marq 30s linear infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
