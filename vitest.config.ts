import path from 'node:path';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(dirname, 'apps/web/src'),
      '@utils/core': path.resolve(dirname, 'packages/core'),
      '@utils/modules': path.resolve(dirname, 'packages/modules'),
      '@utils/domains': path.resolve(dirname, 'packages/domains'),
      '@chroma-core/default-embed': path.resolve(
        dirname,
        'packages/modules/db/chroma/dummy-embed.ts',
      ),
    },
  },
  test: {
    include: ['packages/**/*.test.{ts,tsx}', 'apps/**/*.test.{ts,tsx}'],
  },
});
