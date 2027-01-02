import * as v from 'valibot';

import { csv2array } from '@utils/core/file';

/**
 * 外部から取り込む CSV の行データに対する境界スキーマ。
 *
 * csv2array は「文字列 → string[][]」への字句パーサで、カラム数が
 * 不揃いな（ラグ付きの）CSV もそのまま通してしまう。スプレッドシートは
 * 矩形グリッドを前提としているので、境界で「非空」「全行の列数が一致」
 * を検査し、内側では合法な string[][] だけを相手にする。
 */
const csvRowsSchema = v.pipe(
	v.array(v.array(v.string())),
	v.minLength(1, 'CSV が空です'),
	v.check((rows) => {
		const width = rows[0]?.length ?? 0;
		return rows.every((row) => row.length === width);
	}, 'CSV の列数が行ごとに一致していません'),
);

/** CSV テキストをパースし、境界で検査して Result（safeParse）を返す。 */
export const parseCsvRows = (csv: string) =>
	v.safeParse(csvRowsSchema, csv2array(csv));
