import type { CsvSpreadsheetState, EditState } from './types';

/**
 * read 側（CQRS）: 状態から UI が使う値を取り出す selector。
 *
 * 派生値（hasData / rowCount / colCount）と単純な読み出し（rows / fileName）は
 * ここで計算する。一方、選択・編集中の状態は、投影せず `EditState`
 * （判別可能ユニオン）をそのまま UI に渡す。UI 側が `edit.kind` で網羅的に
 * 分岐することで、「下書きを持たない編集中」のような不正状態を UI 層でも
 * 型で排除できる。i-state には依存しない（domain の leaf）。
 */

export const selectors = {
	rows: (state: CsvSpreadsheetState): string[][] => state.rows,

	fileName: (state: CsvSpreadsheetState): string | null => state.fileName,

	hasData: (state: CsvSpreadsheetState): boolean => state.rows.length > 0,

	rowCount: (state: CsvSpreadsheetState): number => state.rows.length,

	colCount: (state: CsvSpreadsheetState): number => state.rows[0]?.length ?? 0,

	// 選択・編集状態は EditState をそのまま返す（loose な null 許容に投影しない）。
	edit: (state: CsvSpreadsheetState): EditState => state.edit,
};
