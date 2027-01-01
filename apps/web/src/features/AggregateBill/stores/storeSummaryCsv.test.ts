import { describe, expect, it } from 'vitest';

import { Bill } from '../domains/models/Bill';

import { buildStoreSummaryCsv, buildStoreSummaryRows } from './storeSummaryCsv';

describe('buildStoreSummaryRows', () => {
	it('同じ店舗名の金額を合算し、金額の降順で並べる', () => {
		const bills = [
			new Bill(['2026-01-01', 'A店', '500']),
			new Bill(['2026-01-02', 'B店', '3000']),
			new Bill(['2026-01-03', 'A店', '1200']),
			new Bill(['2026-01-04', 'C店', '1000']),
		];

		expect(buildStoreSummaryRows(bills)).toEqual([
			{ store: 'B店', amount: 3000 },
			{ store: 'A店', amount: 1700 },
			{ store: 'C店', amount: 1000 },
		]);
	});

	it('空配列の場合は空配列を返す', () => {
		expect(buildStoreSummaryRows([])).toEqual([]);
	});

	it('負の金額（返金など）も合算される', () => {
		const bills = [
			new Bill(['2026-01-01', 'A店', '1000']),
			new Bill(['2026-01-02', 'A店', '-300']),
			new Bill(['2026-01-03', 'B店', '500']),
		];

		expect(buildStoreSummaryRows(bills)).toEqual([
			{ store: 'A店', amount: 700 },
			{ store: 'B店', amount: 500 },
		]);
	});
});

describe('buildStoreSummaryCsv', () => {
	it('ヘッダー付きで店舗別の合算・降順データをCSV文字列に変換する', () => {
		const bills = [
			new Bill(['2026-01-01', 'A店', '500']),
			new Bill(['2026-01-02', 'B店,本店', '3000']),
			new Bill(['2026-01-03', 'A店', '1200']),
		];

		expect(buildStoreSummaryCsv(bills)).toBe(
			'store,amount\n"B店,本店",3000\nA店,1700',
		);
	});
});
