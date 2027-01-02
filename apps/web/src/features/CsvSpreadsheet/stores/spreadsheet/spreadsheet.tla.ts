/**
 * CsvSpreadsheet ストアの状態機械モデル（tla-ts 用）
 *
 * 実装: 同ディレクトリの actions.ts / state.ts ＋ ../../domains/spreadsheet.ts
 *
 * このファイルは tla-ts で有界モデル検査するための「モデル」であり、
 * 実装コードそのものではない。同期の状態遷移だけを抜き出し、
 * tla-ts が扱える有限の型に丸めている。
 *
 * 実行: pnpm verify:tla（apps/・packages/ 配下の *.tla.ts を探索して検査）
 * 詳細: doc/tla-verification.md
 *
 * 状態:
 *   rows 2x2 のセル（'' | 'a'）
 *   edit 選択・編集中のセル（判別可能ユニオン）
 *
 * 実装では selectedCell / editingCell / editValue を EditState に統合した。
 * これにより「編集中のセルが範囲外を指す」という不正状態は
 * deleteRow / deleteColumn で edit を idle に倒すだけで構造的に消える。
 */

type Cell = '' | 'a';
type Pos = { row: 0 | 1; col: 0 | 1 };

type EditState =
	| { kind: 'idle' }
	| { kind: 'selected'; cell: Pos }
	| { kind: 'editing'; cell: Pos; draft: Cell };

let rows: Cell[][] = [
	['', ''],
	['', ''],
];
let edit: EditState = { kind: 'idle' };

export const selectCell = (row: 0 | 1, col: 0 | 1) => {
	if (rows[row] === undefined) return;
	if (rows[row][col] === undefined) return;
	edit = { kind: 'selected', cell: { row, col } };
};

export const startEditing = (row: 0 | 1, col: 0 | 1) => {
	if (rows[row] === undefined) return;
	if (rows[row][col] === undefined) return;
	edit = { kind: 'editing', cell: { row, col }, draft: rows[row][col] };
};

export const setDraft = (value: Cell) => {
	if (edit.kind !== 'editing') return;
	edit = { kind: 'editing', cell: edit.cell, draft: value };
};

export const commitEdit = () => {
	if (edit.kind !== 'editing') return;
	const row = edit.cell.row;
	const col = edit.cell.col;
	const draft = edit.draft;
	rows = rows.map((r, ri) =>
		ri === row ? r.map((c, ci) => (ci === col ? draft : c)) : r,
	);
	edit = { kind: 'selected', cell: { row, col } };
};

export const cancelEdit = () => {
	if (edit.kind !== 'editing') return;
	edit = { kind: 'selected', cell: edit.cell };
};

export const deleteRow = (row: 0 | 1) => {
	if (rows.length <= 1) return;
	rows = rows.filter((_, i) => i !== row);
	edit = { kind: 'idle' };
};

export const deleteColumn = (col: 0 | 1) => {
	if ((rows[0]?.length ?? 0) <= 1) return;
	rows = rows.map((r) => r.filter((_, i) => i !== col));
	edit = { kind: 'idle' };
};

/** 不変条件: 編集中のセルは必ず rows の範囲内を指す */
export const editingInBounds = () => {
	if (edit.kind !== 'editing') return true;
	if (edit.cell.row >= rows.length) return false;
	if (edit.cell.col >= rows[0].length) return false;
	return true;
};

/** 不変条件: 選択中のセルは必ず rows の範囲内を指す */
export const selectedInBounds = () => {
	if (edit.kind === 'idle') return true;
	if (edit.cell.row >= rows.length) return false;
	if (edit.cell.col >= rows[0].length) return false;
	return true;
};

/** 不変条件: rows は空にならない */
export const rowsNonEmpty = () => rows.length >= 1;
