import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    open: true,
    headers: {
      'Content-Security-Policy': "script-src 'self' 'unsafe-eval';"
    }
  }
});