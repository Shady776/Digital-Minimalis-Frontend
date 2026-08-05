/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1C2321",
        paper: "#FBFBF9",
        panel: "#F1F3EF",
        moss: "#41564A",
        "moss-light": "#DCE5DE",
        "moss-dark": "#2C3B32",
        clay: "#B25D53",
        "clay-light": "#F3E1DD",
        mist: "#7C8880",
        line: "#E4E7E2",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
