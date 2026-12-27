import { defineConfig } from 'astro/config';

// Yayın adresi ortam değişkeninden gelir, böylece aynı kod
// GitHub Pages, Netlify ya da özel bir domain altında çalışır.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
});
