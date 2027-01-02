import { defineStore } from '@utils/modules/i-state';

import { actions } from './actions';
import { queries } from './queries';
import { initialState } from './state';

export { actions };
export { serializeCell } from '../../domains/csv';
export { queries };
export type {
	CellPosition,
	CsvSpreadsheetState,
} from '../../domains/spreadsheet';

export const CsvSpreadsheetStore = defineStore({
	state: initialState,
	queries,
	actions,
});
