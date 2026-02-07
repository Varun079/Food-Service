/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            animation: {
                'shimmer': 'shimmer 2.5s infinite',
                'ping': 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
            },
            keyframes: {
                shimmer: {
                    '100%': { transform: 'translateX(150%) skewX(-12deg)' },
                }
            }
        },
    },
    plugins: [],
}
