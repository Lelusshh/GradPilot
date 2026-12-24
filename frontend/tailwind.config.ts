import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dust: {
          DEFAULT: "#D3D0CB",
          light: "#EAE8E4",
          surface: "#F5F4F1",
          deep: "#B9B5AE",
        },
        crimson: {
          DEFAULT: "#511730",
          hover: "#66203E",
          soft: "#7A2D4E",
        },
        slateblue: {
          DEFAULT: "#4F646F",
          dark: "#2C3A42",
          muted: "#6B7E88",
        },
        ink: {
          DEFAULT: "#1E2428",
          muted: "#4F646F",
          subtle: "#73828A",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "scan-laser": {
          "0%": { top: "0%", opacity: "0.2" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { top: "96%", opacity: "0.2" },
        },
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
        "scan-laser": "scan-laser 1.9s cubic-bezier(0.4, 0, 0.2, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
