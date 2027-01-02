import { defineStore } from '@utils/modules/i-state';

import { actions } from './actions';
import { queries } from './queries';
import { initialState } from './state';

export { actions };
export { serializeCell } from '../../domains/serializeCell';
export { queries };
export type { CellPosition, CsvSpreadsheetState } from './type';

export const CsvSpreadsheetStore = defineStore({
	state: initialState,
	queries,
	actions,
});
