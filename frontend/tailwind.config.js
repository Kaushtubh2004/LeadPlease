/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#13112e', // page background (deep indigo)
        surface: '#1c1942', // card / panel
        'surface-2': '#241f54', // raised surface
        line: '#2f2a63', // borders
        accent: '#f59e0b', // amber (the one accent)
        'accent-deep': '#d97706', // amber pressed/hover
        'text-hi': '#f5f3ff', // primary text
        'text-lo': '#a5a0c9', // muted text
        positive: '#34d399', // success / "good" states
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
