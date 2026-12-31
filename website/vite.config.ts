import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The site's security policy doesn't allow data: URLs
  build: { assetsInlineLimit: 0 },
  // The legal pages and theme preview read the launcher's own files
  server: { fs: { allow: ['.', '../packages'] } },
});
