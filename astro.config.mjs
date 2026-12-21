import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://gradeup.studio',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
