/** @type {import('dependency-cruiser').IConfiguration} */

// ── 垂直レイヤリング（features/* と shared/ の配下） ────────────────────────
// 下位レイヤ → 上位レイヤ への import を禁止する。
// 下から上へ:
//   domains/constants < domains/models < api/modules < stores < services < hooks < ui < layouts < pages
// 同じ配列内は同一レイヤ（相互 import OK）。
// domains/ は「ドメイン情報（constants + models）をまとめるグルーピングフォルダ」で、
// そこに含まれる constants / models が別々のレイヤを成す（同居は意図どおり）。
const LAYER_LEVELS = [
  ['domains/constants'], // 0: 定数（最下層）
  ['domains/models'], // 1: ドメインモデル
  ['api', 'modules'], // 2: データアクセス / ロジック
  ['stores'], // 3: ストア（状態管理）
  ['services'], // 4: サービス（DI）
  ['hooks'], // 5: React フック（store/service を束ね、component 系から使われる）
  ['ui'], // 6: UI コンポーネント
  ['layouts'], // 7: レイアウト
  ['pages'], // 8: ページ（最上層）
];

// 各レイヤについて「上位レイヤへの import を禁止する」ルールを生成する。
// - fromPath: from のパス先頭（features では同一 feature を表すキャプチャを含む）
// - toRef   : to のパスで同じスコープを参照する形（`$1` は from のキャプチャを展開）
function buildLayerRules(scopeLabel, fromPath, toRef) {
  const rules = [];
  for (let i = 0; i < LAYER_LEVELS.length - 1; i++) {
    const from = LAYER_LEVELS[i];
    const to = LAYER_LEVELS.slice(i + 1).flat();
    rules.push({
      name: `no-upward-import-${scopeLabel}-${from.join('-')}`,
      comment: `${scopeLabel} 配下: ${from.join('/')} は上位レイヤ [${to.join('/')}] を import してはならない`,
      severity: 'error',
      from: { path: `${fromPath}(?:${from.join('|')})/` },
      to: { path: `${toRef}(?:${to.join('|')})/` },
    });
  }
  return rules;
}

const featureLayerRules = buildLayerRules(
  'feature',
  '^apps/web/src/features/([^/]+)/',
  '^apps/web/src/features/$1/',
);
const sharedLayerRules = buildLayerRules(
  'shared',
  '^apps/web/src/shared/',
  '^apps/web/src/shared/',
);

module.exports = {
  forbidden: [
    // ── パッケージ間レイヤリング強制 ────────────────────────────────────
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
    // ── apps/web 配下の境界 ────────────────────────────────────────────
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
    // ── feature の domains は「純粋ドメイン層」（leaf） ───────────────────
    // store → domain の一方向だけを許し、domain → 上位レイヤを禁止する。
    // 依存できるのは @utils/core（＋ valibot）と同一 domains 配下のみ。
    {
      name: 'feature-domain-not-to-upper-layers',
      comment:
        'feature の domains は同一 feature の stores/services/hooks/ui/pages/layouts/api/modules を import してはならない（store → domain の一方向のみ許可）',
      severity: 'error',
      from: { path: '^apps/web/src/features/([^/]+)/domains/' },
      to: {
        path: '^apps/web/src/features/$1/(stores|services|hooks|ui|pages|layouts|api|modules)/',
      },
    },
    {
      name: 'feature-domain-not-to-react-or-modules',
      comment:
        'feature の domains は @utils/modules（React/UI ラッパ・i-state）や react を import してはならない',
      severity: 'error',
      from: { path: '^apps/web/src/features/([^/]+)/domains/' },
      to: { path: '^(packages/modules/|react)' },
    },
    // ── 垂直レイヤリング（上記 LAYER_LEVELS から生成） ───────────────────
    ...featureLayerRules,
    ...sharedLayerRules,
    // ── DI: service は store を実行時 import しない（型のみ import type は許可） ──
    {
      name: 'service-not-to-store-runtime',
      comment: 'services (DI) は stores を実行時に import してはならない（型のみ許可）',
      severity: 'error',
      from: { path: '^apps/web/src/features/([^/]+)/services/' },
      to: {
        path: '^apps/web/src/features/$1/stores/',
        dependencyTypesNot: ['type-only', 'type-import', 'pre-compilation-only'],
      },
    },
    {
      name: 'shared-service-not-to-store-runtime',
      comment: 'shared の services は stores を実行時に import してはならない（型のみ許可）',
      severity: 'error',
      from: { path: '^apps/web/src/shared/services/' },
      to: {
        path: '^apps/web/src/shared/stores/',
        dependencyTypesNot: ['type-only', 'type-import', 'pre-compilation-only'],
      },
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
        'どこからも参照されない孤児モジュールを警告 (テスト・ambient型定義 .d.ts・TLAモデル・knipで除外済みの dummy-embed は除外)',
      severity: 'warn',
      from: {
        orphan: true,
        pathNot:
          '\\.(test|spec)\\.[jt]sx?$|\\.d\\.ts$|\\.tla\\.ts$|dummy-embed\\.ts$',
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
