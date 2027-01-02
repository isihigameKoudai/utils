import type { CellPosition, EditState } from './types';

/**
 * CsvSpreadsheet の状態遷移（reducer）を表す純粋関数群。
 *
 * 依存は一切持たず（副作用なし）、rows と EditState だけを受け取り
 * 新しい値を返す。dispatch や DOM / ファイル I/O はここには登場しない。
 * 「確定するとどうなるか」がシグネチャだけで読める。
 */

const cellExists = (rows: string[][], pos: CellPosition): boolean =>
	rows[pos.row]?.[pos.col] !== undefined;

export const reducer = {
	selectCell(
		rows: string[][],
		current: EditState,
		pos: CellPosition,
	): EditState {
		return cellExists(rows, pos) ? { kind: 'selected', cell: pos } : current;
	},

	startEditing(
		rows: string[][],
		current: EditState,
		pos: CellPosition,
	): EditState {
		return cellExists(rows, pos)
			? { kind: 'editing', cell: pos, draft: rows[pos.row][pos.col] }
			: current;
	},

	setDraft(current: EditState, draft: string): EditState {
		return current.kind === 'editing' ? { ...current, draft } : current;
	},

	commitEdit(
		rows: string[][],
		current: EditState,
	): { rows: string[][]; edit: EditState } {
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
	},

	cancelEdit(current: EditState): EditState {
		return current.kind === 'editing'
			? { kind: 'selected', cell: current.cell }
			: current;
	},

	clearCell(rows: string[][], pos: CellPosition): string[][] {
		return rows.map((row, ri) =>
			ri === pos.row
				? row.map((cell, ci) => (ci === pos.col ? '' : cell))
				: row,
		);
	},

	addRow(rows: string[][]): string[][] {
		const colCount = rows[0]?.length ?? 1;
		return [...rows, Array.from({ length: colCount }, () => '')];
	},

	deleteRow(rows: string[][], row: number): string[][] {
		return rows.length <= 1 ? rows : rows.filter((_, i) => i !== row);
	},

	addColumn(rows: string[][]): string[][] {
		return rows.map((row) => [...row, '']);
	},

	deleteColumn(rows: string[][], col: number): string[][] {
		return (rows[0]?.length ?? 0) <= 1
			? rows
			: rows.map((row) => row.filter((_, i) => i !== col));
	},

	moveRow(rows: string[][], from: number, to: number): string[][] {
		if (from === to) return rows;
		const next = [...rows];
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		return next;
	},

	moveColumn(rows: string[][], from: number, to: number): string[][] {
		if (from === to) return rows;
		return rows.map((row) => {
			const next = [...row];
			const [cell] = next.splice(from, 1);
			next.splice(to, 0, cell);
			return next;
		});
	},
};
