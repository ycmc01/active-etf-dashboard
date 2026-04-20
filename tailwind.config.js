/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bull: "#ef4444",
        bear: "#22c55e",
        panel: "#0f172a",
        panel2: "#1e293b",
      },
    },
  },
  plugins: [],
};
