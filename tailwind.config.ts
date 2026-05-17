import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#0e1628",
          deep: "#050a14",
          card: "#000000",
          raised: "#0d1424",
          border: "rgba(255,255,255,0.14)",
        },
        foreground: {
          DEFAULT: "#ffffff",
          muted: "#94a3b8",
        },
        /** Primary interaction: white on dark (logo palette). */
        accent: {
          DEFAULT: "#ffffff",
          hover: "#e4e4e7",
          subtle: "rgba(255,255,255,0.08)",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        heading: ["var(--font-heading)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        brand: "2px",
      },
      boxShadow: {
        card: "0 12px 40px rgba(0, 0, 0, 0.55)",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "fade-in-up": "fadeInUp 0.45s ease-out both",
        shimmer: "shimmer 10s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
