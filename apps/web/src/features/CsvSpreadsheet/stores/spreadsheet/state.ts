import type { CsvSpreadsheetState } from '../../domains/spreadsheet';

export const initialState: CsvSpreadsheetState = {
	rows: [],
	fileName: null,
	edit: { kind: 'idle' },
};
