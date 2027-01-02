import type { CsvSpreadsheetState } from './type';

export const initialState: CsvSpreadsheetState = {
	rows: [],
	fileName: null,
	edit: { kind: 'idle' },
};
