/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      // Note: line-clamp is now included by default in Tailwind v3.3+
      // Custom line-clamp values can still be defined if needed
      lineClamp: {
        2: '2',
        3: '3',
      },
    },
  },
  plugins: [
    // @tailwindcss/line-clamp removed - now included by default in Tailwind v3.3+
  ],
}

