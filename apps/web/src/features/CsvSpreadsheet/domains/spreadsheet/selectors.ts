import type { CellPosition, CsvSpreadsheetState } from './types';

/**
 * read 側（CQRS）: 状態からの値の投影（selector）。
 *
 * `edit: EditState` から selectedCell / editingCell / editValue を導出する
 * 純粋な読み出し関数群。reducer（write 側）と対を成すが、こちらは状態を
 * 変えず、値を返すだけ。i-state には依存しない（domain の leaf）。
 */

export const selectors = {
	rows: (state: CsvSpreadsheetState): string[][] => state.rows,

	fileName: (state: CsvSpreadsheetState): string | null => state.fileName,

	hasData: (state: CsvSpreadsheetState): boolean => state.rows.length > 0,

	rowCount: (state: CsvSpreadsheetState): number => state.rows.length,

	colCount: (state: CsvSpreadsheetState): number => state.rows[0]?.length ?? 0,

	// 以下 3 つは EditState の「投影」。idle / selected / editing の判別を
	// selector が担い、UI には select済み・編集中のセルと下書き値を渡す。
	selectedCell: (state: CsvSpreadsheetState): CellPosition | null =>
		state.edit.kind === 'idle' ? null : state.edit.cell,

	editingCell: (state: CsvSpreadsheetState): CellPosition | null =>
		state.edit.kind === 'editing' ? state.edit.cell : null,

	editValue: (state: CsvSpreadsheetState): string =>
		state.edit.kind === 'editing' ? state.edit.draft : '',
};
