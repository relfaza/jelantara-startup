import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages project URL uses /repository-name/
  // GitHub Actions sets BASE_PATH during build.
  base: process.env.BASE_PATH || '/',
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Titik Jelantah',
        short_name: 'Titik Jelantah',
        description: 'Jaringan pengumpulan minyak jelantah berbasis komunitas.',
        theme_color: '#176b4d',
        background_color: '#f5f7f4',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ]
});