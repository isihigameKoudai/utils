/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // ── レイヤリング強制 ────────────────────────────────────────────────
    // 依存方向: apps/web → packages/{domains → modules → core}
    // (core は最下層。上位レイヤへの import を機械的に禁止する)
    {
      name: 'layer-core-is-leaf',
      comment: 'core は上位レイヤ (modules / domains / apps-web) を import してはならない',
      severity: 'error',
      from: { path: '^packages/core' },
      to: { path: '^(packages/(modules|domains)|apps/web)' },
    },
    {
      name: 'layer-modules-below-domains',
      comment: 'modules は domains / apps-web を import してはならない',
      severity: 'error',
      from: { path: '^packages/modules' },
      to: { path: '^(packages/domains|apps/web)' },
    },
    {
      name: 'layer-domains-below-web',
      comment: 'domains は apps-web を import してはならない',
      severity: 'error',
      from: { path: '^packages/domains' },
      to: { path: '^apps/web' },
    },

    // ── 一般ルール ──────────────────────────────────────────────────────
    {
      name: 'no-circular',
      comment: '循環依存は禁止',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      comment:
        'どこからも参照されない孤児モジュールを警告 (テスト・ambient型定義 .d.ts は除外)',
      severity: 'warn',
      from: {
        orphan: true,
        pathNot: '\\.(test|spec)\\.[jt]sx?$|\\.d\\.ts$',
      },
      to: {},
    },
    {
      name: 'not-to-unresolvable',
      comment: '解決できない壊れた import は禁止',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'not-to-copyleft',
      comment: 'コピーレフト (GPL/LGPL/AGPL) ライセンスの外部依存は禁止',
      severity: 'error',
      from: {},
      to: { license: 'GPL' },
    },
    {
      name: 'no-inter-feature-imports',
      comment: 'features 同士の横断 import は禁止（同じ feature 内は許可）',
      severity: 'error',
      from: { path: '^apps/web/src/features/([^/]+)/' },
      to: {
        path: '^apps/web/src/features/([^/]+)/',
        pathNot: '^apps/web/src/features/$1/',
      },
    },
    {
      name: 'shared-not-to-features',
      comment: 'shared は features を import してはならない',
      severity: 'error',
      from: { path: '^apps/web/src/shared/' },
      to: { path: '^apps/web/src/features/' },
    },
  ],

  options: {
    doNotFollow: { path: 'node_modules' },
    // ビルド成果物・coverage は cruise 対象外（apps/web/dist が残るだけで誤爆するため）
    exclude: { path: '^(apps/web/dist|coverage)/' },
    // TypeScript 7.0.x は dependency-cruiser が未対応 → SWC でパースする
    parser: 'swc',
    // `@` エイリアス (root tsconfig.json の `@/*` → apps/web/src/*) を解決する
    tsConfig: { fileName: 'tsconfig.json' },
    // pnpm workspace のシンボリックリンク (`@utils/*`) を実パス (`packages/*`) に解決する
    externalModuleResolutionStrategy: 'node_modules',
    // ESM-only な依存 (vite 等) の exports 解決に必要
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
