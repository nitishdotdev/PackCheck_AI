import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Vitest 5 no longer excludes build output by default; run only source tests.
    exclude: ['**/node_modules/**', '**/.git/**', '**/dist/**'],
  },
});
