import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#050507",
          900: "#0A0A0F",
          800: "#101018"
        },
        accent: {
          600: "#E11D48",
          700: "#BE123C",
          800: "#9F1239"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(225,29,72,.25), 0 0 24px rgba(225,29,72,.20)"
      }
    }
  },
  plugins: []
} satisfies Config;

