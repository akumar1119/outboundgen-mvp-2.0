import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'

export default defineConfig({
  plugins: [
    react({
      jsxRuntime: 'automatic',
      babel: {
        plugins: [
          '@babel/plugin-transform-react-jsx',
          'babel-plugin-macros'
        ]
      },
      fastRefresh: true
    }),
    createSvgIconsPlugin({
      iconSets: ['lucide']
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.claude'),
      '@dashboard': path.resolve(__dirname, '.claude/dashboard'),
      '@utils': path.resolve(__dirname, '.claude/utils'),
      '@services': path.resolve(__dirname, '.claude/services'),
      '@stores': path.resolve(__dirname, '.claude/stores'),
      '@components': path.resolve(__dirname, '.claude/components'),
      '@lib': path.resolve(__dirname, '.claude/lib')
    }
  },
  server: {
    port: 3002,
    host: 'localhost',
    watch: {
      usePolling: false,
      interval: 1000
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5001/api',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
