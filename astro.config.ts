import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { siteConfig } from './src/config';

// https://astro.new/config
export default defineConfig({
  site: siteConfig.url,
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      // 双主题：CSS 里按 [data-theme] 切换，见 src/styles/global.css
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
