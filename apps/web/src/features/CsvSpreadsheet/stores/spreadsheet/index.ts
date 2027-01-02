import { defineStore } from '@utils/modules/i-state';

import { actions } from './actions';
import { queries } from './queries';
import { initialState } from './state';

export { actions };
export { serializeCell } from '../../domains/csv';
export { queries };
export type { CellPosition } from '../../domains/spreadsheet';
export type { CsvSpreadsheetState } from './type';

export const CsvSpreadsheetStore = defineStore({
	state: initialState,
	queries,
	actions,
});
