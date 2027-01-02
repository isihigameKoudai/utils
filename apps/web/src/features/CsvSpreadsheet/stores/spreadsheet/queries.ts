import type { QueriesProps } from '@utils/modules/i-state';

import { selectors } from '../../domains/spreadsheet';
import type { CsvSpreadsheetState } from '../../domains/spreadsheet';

// store の read API（i-state の queries）は、domain の純粋な selector を
// そのまま使う薄いアダプタ。値の投影ロジック自体は domains/spreadsheet/selectors.ts に
// 置く（read 側も write 側の reducer と同様に domain が持つ）。
export const queries = {
	...selectors,
} satisfies QueriesProps<CsvSpreadsheetState>;
