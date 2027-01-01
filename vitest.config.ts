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
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['packages/**/*.{ts,tsx}', 'apps/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.{ts,tsx}',
        '**/*.tla.ts',
        'apps/web/src/generated/**',
        'apps/web/src/routes/**',
        'packages/modules/db/chroma/dummy-embed.ts',
      ],
      // カバレッジゲート。現状（Statements 26.07% / Branches 23.87% /
      // Functions 25.74% / Lines 26.17%）を下回らないよう、安全マージンをみて
      // 初期値を設定。テストを追加したらこの閾値を徐々に引き上げていく。
      thresholds: {
        statements: 25,
        branches: 20,
        functions: 22,
        lines: 25,
      },
    },
  },
});
