import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // StokvelHub brand — warm, trustworthy greens with a gold accent.
        brand: {
          50: "#eefdf3",
          100: "#d6f8e1",
          200: "#aeefc6",
          300: "#76e0a3",
          400: "#3cc97a",
          500: "#15a35a",
          600: "#0a8348",
          700: "#0a683b",
          800: "#0c5232",
          900: "#0a432b",
        },
        gold: {
          400: "#f5c542",
          500: "#e3a91a",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
