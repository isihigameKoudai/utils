import type { EditState } from '../../domains/spreadsheet/types';

/**
 * store（i-state）が管理する状態の型。
 *
 * ドメイン型（EditState / CellPosition）は domains/spreadsheet/types.ts が所有し、
 * ここではそれらを束ねた store の形状だけを定義する。
 */
export type CsvSpreadsheetState = {
	rows: string[][];
	fileName: string | null;
	edit: EditState;
};
