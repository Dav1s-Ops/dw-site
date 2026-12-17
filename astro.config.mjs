// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import { unified } from "@astrojs/markdown-remark";
import rehypeExternalLinks from "rehype-external-links";
import expressiveCode from 'astro-expressive-code';
import rehypeLightbox from './src/plugins/rehype-lightbox.ts';
import pagefind from 'astro-pagefind';

// https://astro.build/config
export default defineConfig({
  site: 'https://dw-code-blog.dev',
  integrations: [
    expressiveCode({
      themes: ['github-dark-default'],
      styleOverrides: {
        borderColor: '#363636',
        borderRadius: '6px',
        codeFontFamily: "'B612 Mono', monospace",
        frames: { editorTabBarBackground: '#333', terminalTitlebarBackground: '#333' },
      },
    }),
    react(),
    sitemap({ filter: (page) => !page.includes('/lab') }),
    pagefind(),
  ],
  adapter: cloudflare({imageService: 'compile'}),
  image: {
    layout: 'constrained',
    remotePatterns: [{ protocol: 'https', hostname: 'img.dav1s.dev' }],
  },
  // No Astro.session usage; stops the adapter injecting an unconfigured SESSION KV binding
  session: false,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret' }),
      TURNSTILE_SECRET_KEY: envField.string({ context: 'server', access: 'secret' }),
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({ context: 'client', access: 'public' }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: { include: ['nanostores', '@nanostores/react', 'gsap', '@gsap/react'] },
    ssr: { optimizeDeps: { include: ['nanostores', '@nanostores/react', 'gsap', '@gsap/react'] } },
  },
  markdown: {
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeLightbox,
      ],
    }),
  },
});