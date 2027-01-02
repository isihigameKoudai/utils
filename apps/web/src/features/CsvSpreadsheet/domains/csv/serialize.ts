import type { CsvSafeValue } from './types';

const isFormulaPrefix = (value: string): boolean => {
	if (value.length === 0) return false;
	const first = value.charCodeAt(0);
	// = (0x3d), + (0x2b), - (0x2d), @ (0x40), タブ (0x09), CR (0x0d)
	return (
		first === 0x3d ||
		first === 0x2b ||
		first === 0x2d ||
		first === 0x40 ||
		first === 0x09 ||
		first === 0x0d
	);
};

/**
 * セル値を CSV 出力用に無害化する smart constructor。
 *
 * - スプレッドシートで数式として評価される値（=, +, -, @, タブ, CR で始まる）は
 *   先頭に ' を付与して無害化する（フォーミュラインジェクション対策）。
 * - カンマ / ダブルクォート / 改行を含む値はダブルクォートで囲む。
 *
 * 戻り値が CsvSafeValue（ブランド型）なので、無害化を経ずに
 * 生のセル値を CSV 化関数へ渡すことは型で弾かれる。
 */
export const serializeCell = (value: string): CsvSafeValue => {
	let safe = value;
	if (isFormulaPrefix(safe)) {
		safe = `'${safe}`;
	}
	if (safe.includes(',') || safe.includes('"') || safe.includes('\n')) {
		return `"${safe.replace(/"/g, '""')}"` as CsvSafeValue;
	}
	return safe as CsvSafeValue;
};

/**
 * 無害化済みの 2 次元配列を CSV 文字列へ結合する。
 * CsvSafeValue[][] しか受け取らないため、serializeCell を
 * 通していない生の rows は型エラーになる。
 */
export const rowsToCsv = (rows: CsvSafeValue[][]): string =>
	rows.map((row) => row.join(',')).join('\n');
