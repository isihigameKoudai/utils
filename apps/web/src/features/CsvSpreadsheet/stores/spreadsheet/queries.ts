import type { QueriesProps } from '@utils/modules/i-state';

import type { CsvSpreadsheetState } from './type';

/**
 * store の read API（i-state の queries）。CsvSpreadsheetState 上の純粋な
 * 導出（selector）。ドメインの EditState は edit でそのまま公開し、UI 側で
 * kind の網羅分岐をコンパイラに検査させる。
 *
 * ドメイン層の純粋な読み出し（EditState → selectedCell 等の単体関数）は
 * domains/spreadsheet/ 以下に置き、ここでは store 形状に依存する導出のみ持つ。
 */
export const queries = {
	rows: (state: CsvSpreadsheetState): string[][] => state.rows,

	fileName: (state: CsvSpreadsheetState): string | null => state.fileName,

	hasData: (state: CsvSpreadsheetState): boolean => state.rows.length > 0,

	rowCount: (state: CsvSpreadsheetState): number => state.rows.length,

	colCount: (state: CsvSpreadsheetState): number => state.rows[0]?.length ?? 0,

	// edit（EditState）は domain が所有するドメイン型。store としては
	// そのまま UI に渡し、UI 側が kind で網羅的に分岐する。
	edit: (state: CsvSpreadsheetState) => state.edit,
} satisfies QueriesProps<CsvSpreadsheetState>;
