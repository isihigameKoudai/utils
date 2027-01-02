import type { CellPosition, EditState } from '../stores/spreadsheet/type';

/**
 * CsvSpreadsheet の状態遷移を表す純粋関数群。
 *
 * 依存は一切持たず（副作用なし）、EditState と rows だけを受け取り
 * 新しい値を返す。dispatch や DOM / ファイル I/O はここには登場しない。
 * 「確定するとどうなるか」がシグネチャだけで読める。
 */

export const cellExists = (rows: string[][], pos: CellPosition): boolean =>
	rows[pos.row]?.[pos.col] !== undefined;

export const selectCell = (
	rows: string[][],
	current: EditState,
	pos: CellPosition,
): EditState =>
	cellExists(rows, pos) ? { kind: 'selected', cell: pos } : current;

export const startEditing = (
	rows: string[][],
	current: EditState,
	pos: CellPosition,
): EditState =>
	cellExists(rows, pos)
		? { kind: 'editing', cell: pos, draft: rows[pos.row][pos.col] }
		: current;

export const setDraft = (current: EditState, draft: string): EditState =>
	current.kind === 'editing' ? { ...current, draft } : current;

export const commitEdit = (
	rows: string[][],
	current: EditState,
): { rows: string[][]; edit: EditState } => {
	if (current.kind !== 'editing') return { rows, edit: current };
	const { cell, draft } = current;
	return {
		rows: rows.map((row, ri) =>
			ri === cell.row
				? row.map((value, ci) => (ci === cell.col ? draft : value))
				: row,
		),
		edit: { kind: 'selected', cell },
	};
};

export const cancelEdit = (current: EditState): EditState =>
	current.kind === 'editing'
		? { kind: 'selected', cell: current.cell }
		: current;

export const clearCell = (rows: string[][], pos: CellPosition): string[][] =>
	rows.map((row, ri) =>
		ri === pos.row ? row.map((cell, ci) => (ci === pos.col ? '' : cell)) : row,
	);

export const addRow = (rows: string[][]): string[][] => {
	const colCount = rows[0]?.length ?? 1;
	return [...rows, Array.from({ length: colCount }, () => '')];
};

export const deleteRow = (rows: string[][], row: number): string[][] =>
	rows.length <= 1 ? rows : rows.filter((_, i) => i !== row);

export const addColumn = (rows: string[][]): string[][] =>
	rows.map((row) => [...row, '']);

export const deleteColumn = (rows: string[][], col: number): string[][] =>
	(rows[0]?.length ?? 0) <= 1
		? rows
		: rows.map((row) => row.filter((_, i) => i !== col));

export const moveRow = (
	rows: string[][],
	from: number,
	to: number,
): string[][] => {
	if (from === to) return rows;
	const next = [...rows];
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved);
	return next;
};

export const moveColumn = (
	rows: string[][],
	from: number,
	to: number,
): string[][] => {
	if (from === to) return rows;
	return rows.map((row) => {
		const next = [...row];
		const [cell] = next.splice(from, 1);
		next.splice(to, 0, cell);
		return next;
	});
};
