// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://herjy6372.github.io',
  base: '/blog',
  trailingSlash: 'always',
  integrations: [sitemap()],
  // 태그 사이 공백을 HTML 규칙대로 유지 (Astro 7 기본값 'jsx'는 공백을 지움)
  compressHTML: true,
  vite: {
    // 조금 오래된 브라우저에 필요한 CSS 접두어(-webkit- 등)를 남김
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
  build: {
    // CSS를 별도 파일로 내보내 CSP(style-src 'self')와 캐시에 유리하게
    inlineStylesheets: 'never',
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
    },
  },
});
