import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Preload the two fonts the first screen needs, so text never flashes. */
function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const files = Object.keys(ctx.bundle).filter((f) => /(bricolage-grotesque-latin|instrument-serif-latin-italic)-[\w-]+\.woff2$/.test(f));
        return {
          html,
          tags: files.map((f) => ({
            tag: 'link',
            attrs: { rel: 'preload', href: './' + f, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head' as const,
          })),
        };
      },
    },
  };
}

export default defineConfig({
  // a stamp that changes with every deploy, so phones always fetch the newest voice note
  define: { __BUILD__: JSON.stringify(Date.now().toString(36)) },
  base: './',
  build: { target: 'es2021', cssMinify: true, assetsInlineLimit: 0, modulePreload: { polyfill: false } },
  plugins: [
    preloadFonts(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icons/favicon.svg', 'icons/apple-touch-icon.png', 'og.png'],
      manifest: {
        name: 'Birthday gift #1',
        short_name: 'Birthday gift #1',
        description: 'For Anita.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#022C22',
        theme_color: '#022C22',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,jpg,jpeg,webp,avif}'],
        // full-size memory photos load only when she taps one; the small collage versions are kept offline
        globIgnores: ['**/moments/moment-[0-9].jpg'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/audio/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'audio',
              rangeRequests: true,
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 6 },
            },
          },
        ],
      },
    }),
  ],
});
