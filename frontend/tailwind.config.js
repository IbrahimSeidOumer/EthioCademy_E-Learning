/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}", // scan all React component files
  ],
  theme: {
    extend: {},
    },
    plugins: [],
    variants: {
        extend: {
            display: ['focus-group'],
        },
        
  }
}
