# TLA モデル検査（tla-ts / react-tla）

型のある状態機械の契約を、有界モデル検査で自動検証するための整備。

## モデルの置き場所と探査ルール

- モデルは `*.tla.ts` という名前で、**検証対象と並べて**置く（テストファイルと同じ感覚）。
  - store ならその store ディレクトリ、utils ならその utils ディレクトリ。
- `pnpm verify:tla` は `apps/` と `packages/` 配下の `*.tla.ts` を探索して順に検査する。
  （実装は `script/verify-tla.mjs`）

```bash
pnpm verify:tla
```

`tla` の終了コード: `0` = 不変条件がすべて成立 / `12` = 不変条件違反（反例のトレースが表示される）。
1 つでも違反・エラーがあるとスクリプトは非ゼロで終了する（テストと同じ）。

## モデルの例

`apps/web/src/features/CsvSpreadsheet/stores/spreadsheet/spreadsheet.tla.ts`

`rows` と `edit`（selectedCell・editingCell・editValue を統合した判別可能ユニオン）の
同期遷移をモデル化している。かつては `deleteRow` / `deleteColumn` が `selectedCell`
だけをクリアして `editingCell` を残すため、以下の反例が出て `pnpm verify:tla` が違反
（exit 12）で終わっていた。

```text
startEditing(1,0) → deleteRow(0)
  rows は 1 行になるが editingCell は {row:1,col:0} のまま
  → 不変条件 editingInBounds が false
```

現在は選択・編集状態を `EditState`（`idle` | `selected` | `editing`）に統合し、
`deleteRow` / `deleteColumn` / `moveRow` / `moveColumn` が `edit` ごと `idle` に倒す。
これにより「編集中のセルが範囲外を指す」という不正状態を型で表現できなくなり、
モデル検査は違反なしで通る（257 状態、depth 15）。

## モデルの前提（有界）

- セルの値は `'' | 'a'`、rows は 2x2 から開始（`deleteRow` / `deleteColumn` で縮む）
- アクション引数は `0 | 1` のみ
- `tla-ts` は型から列挙する有限値だけを探索する。**有界の範囲での検証であり、無界の証明ではない**
- モデルは実装の書き写しなので、実装を変えたらモデルも追従させること
- 非同期 I/O は検査できない（`tla-ts` は async をチェック扱いにする）。モデル化するのは同期の状態機械だけ

## react-tla

`@0no-co/react-tla` は React の振る舞い契約や裁定（ruling）を調べる参照用ツール。
アプリのコードを検査するものではないので、依存として入れてあるが実行は都度 CLI で行う。

```bash
pnpm exec react-tla find
pnpm exec react-tla explain useSyncExternalStore
pnpm exec react-tla explain useState --walk
```

### 注意点

- `typescript` の peer は `^6.0.3` を要求するが、このリポジトリは `7.0.2`（tsrs）。
  `pnpm peers check` で unmet peer 警告が出る。
- `react` / `react-dom` は peer の `19.3.1` と一致している。
- `react-tla` は `React 19.3.1` のピンに依存する調査用ツールで、モデル生成系の
  コマンド（`check` など）は TS peer を必要とする。

## サプライチェーン設定（minimumReleaseAge）

このリポジトリは `minimumReleaseAge: 10080`（7日）を strict で運用している。
`tla@0.0.24` / `@0no-co/react-tla@0.0.1` / `tla-ts@0.0.22` / `everystate@0.4.13` は
公開から 7 日未満のため、**2026-12-28 21:51 JST 頃までは `pnpm install` が
ポリシーエラー（`ERR_PNPM_NO_MATURE_MATCHING_VERSION` / lockfile の拒否）で止まる**。
成熟後はそのまま `pnpm install` が通る（`minimumReleaseAgeExclude` での回避はしていない）。
