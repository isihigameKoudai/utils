import { array2csv } from '@utils/core/file';

import type { Bill } from '../domains/models/Bill';

export type StoreSummaryRow = {
	store: string;
	amount: number;
};

/**
 * 請求データを店舗名ごとに合算し、金額の降順で並べる
 * @param records - 請求モデルの配列
 * @returns 店舗別に合算・降順ソートされた配列
 */
export const buildStoreSummaryRows = (records: Bill[]): StoreSummaryRow[] => {
	const totals = new Map<string, number>();

	for (const record of records) {
		totals.set(record.store, (totals.get(record.store) ?? 0) + record.amount);
	}

	return Array.from(totals.entries(), ([store, amount]) => ({
		store,
		amount,
	})).toSorted((a, b) => b.amount - a.amount);
};

/**
 * 店舗別に合算・降順ソートしたデータをCSV文字列に変換する
 * @param records - 請求モデルの配列
 * @returns CSV文字列（ヘッダー: store,amount）
 */
export const buildStoreSummaryCsv = (records: Bill[]): string => {
	const rows = buildStoreSummaryRows(records);
	return array2csv([
		['store', 'amount'],
		...rows.map((row) => [row.store, row.amount.toString()]),
	]);
};
