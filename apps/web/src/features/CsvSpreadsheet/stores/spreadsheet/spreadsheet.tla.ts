/**
 * CsvSpreadsheet ストアの状態機械モデル（tla-ts 用）
 *
 * 実装: 同ディレクトリの actions.ts / state.ts
 *
 * このファイルは tla-ts で有界モデル検査するための「モデル」であり、
 * 実装コードそのものではない。同期の状態遷移だけを抜き出し、
 * tla-ts が扱える有限の型に丸めている。
 *
 * 実行: pnpm verify:tla（apps/・packages/ 配下の *.tla.ts を探索して検査）
 * 詳細: doc/tla-verification.md
 *
 * 状態:
 *   rows         2x2 のセル（'' | 'a'）
 *   selectedCell 選択中のセル
 *   editingCell  編集中のセル
 *   editValue    編集中の入力値
 */

type Cell = '' | 'a';
type Pos = { row: 0 | 1; col: 0 | 1 };

let rows: Cell[][] = [
	['', ''],
	['', ''],
];
let selectedCell: Pos | null = null;
let editingCell: Pos | null = null;
let editValue: Cell = '';

export const selectCell = (row: 0 | 1, col: 0 | 1) => {
	if (rows[row] === undefined) return;
	if (rows[row][col] === undefined) return;
	selectedCell = { row, col };
};

export const startEditing = (row: 0 | 1, col: 0 | 1) => {
	if (rows[row] === undefined) return;
	if (rows[row][col] === undefined) return;
	editingCell = { row, col };
	selectedCell = { row, col };
	editValue = rows[row][col];
};

export const setEditValue = (value: Cell) => {
	if (editingCell === null) return;
	editValue = value;
};

export const commitEdit = () => {
	if (editingCell === null) return;
	const row = editingCell.row;
	const col = editingCell.col;
	rows = rows.map((r, ri) =>
		ri === row ? r.map((c, ci) => (ci === col ? editValue : c)) : r,
	);
	editingCell = null;
	editValue = '';
};

export const cancelEdit = () => {
	editingCell = null;
	editValue = '';
};

export const deleteRow = (row: 0 | 1) => {
	if (rows.length <= 1) return;
	rows = rows.filter((_, i) => i !== row);
	selectedCell = null;
	editingCell = null;
};

export const deleteColumn = (col: 0 | 1) => {
	if ((rows[0]?.length ?? 0) <= 1) return;
	rows = rows.map((r) => r.filter((_, i) => i !== col));
	selectedCell = null;
	editingCell = null;
};

/** 不変条件: 編集中のセルは必ず rows の範囲内を指す */
export const editingInBounds = () => {
	if (editingCell === null) return true;
	if (editingCell.row >= rows.length) return false;
	if (editingCell.col >= rows[0].length) return false;
	return true;
};

/** 不変条件: 選択中のセルは必ず rows の範囲内を指す */
export const selectedInBounds = () => {
	if (selectedCell === null) return true;
	if (selectedCell.row >= rows.length) return false;
	if (selectedCell.col >= rows[0].length) return false;
	return true;
};

/** 不変条件: rows は空にならない */
export const rowsNonEmpty = () => rows.length >= 1;
