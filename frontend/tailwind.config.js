/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14171F",
        slate: "#3A3F4B",
        accent: "#5B6CF9",
        accentDark: "#414FD1",
        paper: "#F7F7FB",
        line: "#E4E4EE"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"]
      }
    },
  },
  plugins: [],
}