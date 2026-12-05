import { BUNDLED_ICONS } from './app/utils/icons'

// Statyczny SPA pod GitHub Pages. Ścieżkę bazową ustawia zmienna NUXT_APP_BASE_URL (np. /funds/) – robi to workflow.
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false,
  modules: ['@nuxt/ui', '@vite-pwa/nuxt'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: false },

  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      title: 'Finanse',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'robots', content: 'noindex, nofollow' },
        { name: 'theme-color', content: '#0b1020' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'Finanse' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: 'icon.svg' },
        { rel: 'apple-touch-icon', href: 'apple-touch-icon.png' },
        { rel: 'manifest', href: 'manifest.webmanifest' },
      ],
    },
  },

  router: { options: { hashMode: true } }, // GitHub Pages nie obsługuje przepisywania ścieżek SPA

  colorMode: { preference: 'dark', fallback: 'dark' },

  icon: {
    provider: 'none',
    clientBundle: { scan: true, icons: BUNDLED_ICONS.map(i => i.replace(/^i-lucide-/, 'lucide:')), sizeLimitKb: 512 },
  },

  fonts: { defaults: { weights: [400, 500, 600, 700] } },

  // PWA: instalacja na telefonie + działanie offline (ostatnio pobrane dane).
  pwa: {
    registerType: 'autoUpdate', // nowa wersja aplikacji podmienia się sama przy następnym uruchomieniu
    manifest: {
      name: 'Finanse',
      short_name: 'Finanse',
      description: 'Prywatny dashboard finansów',
      lang: 'pl',
      start_url: './',
      scope: './',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#0b1020',
      theme_color: '#0b1020',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
      // 200/404.html moduł zamienia na adresy bez .html (np. „/404”), których serwer statyczny może nie obsłużyć –
      // a jeden błąd blokuje instalację SW. Hash router i tak potrzebuje tylko index.html.
      globIgnores: ['200.html', '404.html'],
      navigateFallback: null, // hash router – jest tylko index.html
      cleanupOutdatedCaches: true,
      runtimeCaching: [{
        // zaszyfrowane dane: zawsze najpierw sieć (świeże dane), offline – ostatnia kopia z cache
        urlPattern: ({ url }) => url.pathname.endsWith('/data.enc'),
        handler: 'NetworkFirst',
        options: { cacheName: 'funds-data', networkTimeoutSeconds: 5, expiration: { maxEntries: 2 } },
      }],
    },
    client: { installPrompt: true },
    devOptions: { enabled: false },
  },
})
