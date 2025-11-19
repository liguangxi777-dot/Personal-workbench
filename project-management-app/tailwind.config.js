/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Apple风格配色方案
        apple: {
          50: '#f5f5f7',
          100: '#e8e8ed',
          200: '#d2d2dc',
          300: '#a0a0b8',
          400: '#6e6e8c',
          500: '#515162',
          600: '#3a3a4a',
          700: '#1d1d1f',
          800: '#121217',
          900: '#060608',
        },
        // 任务状态色
        'task-todo': '#3B82F6',
        'task-progress': '#F59E0B',
        'task-done': '#10B981',
        // 语义色
        'surface': '#fafafa',
        'surface-hover': '#f4f4f5'
      },
      fontFamily: {
        'sf-pro': ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'SF Pro Icons', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'apple': '0 4px 24px -4px rgba(0, 0, 0, 0.08), 0 2px 8px -4px rgba(0, 0, 0, 0.04)',
        'apple-lg': '0 8px 32px -8px rgba(0, 0, 0, 0.12), 0 4px 16px -4px rgba(0, 0, 0, 0.08)',
      },
      borderRadius: {
        'apple': '12px',
        'apple-lg': '16px',
      },
      spacing: {
        'apple': '24px',
        'apple-lg': '32px',
      }
    },
  },
  plugins: [],
}