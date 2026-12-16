import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { copyFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

function spaGithubPagesFallback() {
  return {
    name: 'spa-github-pages-fallback',
    apply: 'build',
    closeBundle() {
      const index = fileURLToPath(new URL('./dist/index.html', import.meta.url))
      const notFound = fileURLToPath(new URL('./dist/404.html', import.meta.url))
      if (existsSync(index)) copyFileSync(index, notFound)
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      manifest: {
        name: 'LevelUp Academy — Kho Học Thuật Kỹ Thuật Phần Mềm & AI',
        short_name: 'LevelUp Academy',
        description:
          'Kho học thuật toàn diện từ Java Core, Backend, Spring Boot, Kubernetes & OpenShift, Software Engineering, Solution Architect, PM đến AI Engineering & AI Security — học, ôn tập SRS, thực hành & phỏng vấn offline.',
        theme_color: '#0d0f1a',
        background_color: '#0d0f1a',
        display: 'standalone',
        id: './',
        start_url: '.',
        scope: '.',
        lang: 'vi',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,woff2}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 12,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
    spaGithubPagesFallback(),
  ],
  base: process.env.GITHUB_ACTIONS ? '/Learning-Problem-To-Level-Up/' : '/',
})
