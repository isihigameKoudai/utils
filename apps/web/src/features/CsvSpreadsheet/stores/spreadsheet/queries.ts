import type { QueriesProps } from '@utils/modules/i-state';

import type {
	CellPosition,
	CsvSpreadsheetState,
} from '../../domains/spreadsheet';

// selectedCell / editingCell / editValue は内部の EditState（判別可能ユニオン）から
// 「投影」した派生値。状態そのものは単一の `edit` に集約されているが、
// UI がこれまで通り selectedCell / editingCell / editValue を参照できるよう、
// 公開 API（クエリ名と戻り型）は維持する。
export const queries = {
	rows: (state: CsvSpreadsheetState) => state.rows,
	hasData: (state: CsvSpreadsheetState) => state.rows.length > 0,
	rowCount: (state: CsvSpreadsheetState) => state.rows.length,
	colCount: (state: CsvSpreadsheetState) => state.rows[0]?.length ?? 0,
	selectedCell: (state: CsvSpreadsheetState): CellPosition | null =>
		state.edit.kind === 'idle' ? null : state.edit.cell,
	editingCell: (state: CsvSpreadsheetState): CellPosition | null =>
		state.edit.kind === 'editing' ? state.edit.cell : null,
	editValue: (state: CsvSpreadsheetState): string =>
		state.edit.kind === 'editing' ? state.edit.draft : '',
	fileName: (state: CsvSpreadsheetState) => state.fileName,
} satisfies QueriesProps<CsvSpreadsheetState>;
