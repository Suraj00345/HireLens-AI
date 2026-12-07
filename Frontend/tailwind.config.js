/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F2EDE2",
        surface: "#FAF8F2",
        forest: "#173D32",
        forestLight: "#285747",
        brown: "#72533D",
        mutedBrown: "#A58B70",
        sand: "#E5D7C2",
        border: "#E4DCCF",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Playfair Display", "serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(45, 39, 29, 0.06)",
      },
    },
  },
  plugins: [],
};