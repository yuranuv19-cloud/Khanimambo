import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Warm, local palette — avoid generic corporate blue.
        brand: {
          50: "#fef6ec",
          100: "#fce8cc",
          200: "#f8cd8f",
          300: "#f3ab52",
          400: "#ef8f2b",
          500: "#e07316", // primary — terracotta/sunset
          600: "#bd5710",
          700: "#973f10",
          800: "#7a3313",
          900: "#652c14",
        },
        leaf: {
          500: "#2f7a4f", // secondary — trust/verification green
          600: "#256540",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
