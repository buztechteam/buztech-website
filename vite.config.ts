import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Build-time site settings, all optional:
 *  VITE_SITE_URL              final address, e.g. https://buztech.ge  -> og:image, robots sitemap line
 *                             (per-page canonical, hreflang, og:url and sitemap.xml come from scripts/prerender.mjs)
 *  VITE_CF_ANALYTICS_TOKEN    Cloudflare Web Analytics token          -> cookie-free visit statistics
 */
function siteMeta(env: Record<string, string>): Plugin {
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
  const cfToken = env.VITE_CF_ANALYTICS_TOKEN ?? '';
  return {
    name: 'buz-site-meta',
    transformIndexHtml() {
      const tags: { tag: string; attrs: Record<string, string>; injectTo: 'head' | 'body' }[] = [];
      if (siteUrl) {
        tags.push(
          { tag: 'meta', attrs: { property: 'og:image', content: `${siteUrl}/og-image.png` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
        );
      }
      if (cfToken) {
        tags.push({
          tag: 'script',
          attrs: {
            defer: '',
            src: 'https://static.cloudflareinsights.com/beacon.min.js',
            'data-cf-beacon': JSON.stringify({ token: cfToken }),
          },
          injectTo: 'body',
        });
      }
      return tags;
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        // Every crawler is welcome, AI ones included (owner, 12 November 2026). Pages that must stay out of
        // search (Azerbaijani, Russian, 404) say so themselves with a robots meta tag (scripts/prerender.mjs).
        source: `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`,
      });
    },
  };
}

export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  return {
    plugins: [react(), tailwindcss(), siteMeta(env)],
    // The client build's manifest (dist/.vite/manifest.json) names the hashed files: scripts/prerender.mjs reads it to
    // preload each page's dictionary, the hero's script and the h1's font, then deletes it.
    // Help's and News' text chunks (src/help/ge.ts, src/news/en.ts …) are named help-… and news-…, so they never pass for
    // a dictionary (src/i18n/ge.ts …).
    build: {
      target: 'es2022',
      manifest: !isSsrBuild,
      rolldownOptions: {
        output: {
          chunkFileNames: (chunk) => {
            const from = chunk.facadeModuleId?.replace(/\\/g, '/') ?? '';
            const section = ['help', 'news'].find((dir) => from.includes(`/src/${dir}/`));
            return section ? `assets/${section}-[name]-[hash].js` : 'assets/[name]-[hash].js';
          },
        },
      },
    },
    // The footer year, fixed when the site is built so the pre-rendered page and the browser agree
    // (a year read in the browser would differ from the built HTML after New Year: a hydration mismatch).
    define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  };
});
