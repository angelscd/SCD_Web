import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.securitycontroldesign.com',
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  devToolbar: { enabled: false },
});
