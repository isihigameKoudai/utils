import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { klineListSchema } from './scheme';

describe('klineListSchema（Binance klines レスポンス検証）', () => {
	/** Binance が返す 1 ローソク足（12 要素タプル）の正常形 */
	const validKline = [
		1737154800000, // open time
		'0.01634790', // open
		'0.80000000', // high
		'0.01575800', // low
		'0.01577100', // close
		'148976.11427815', // volume
		1737158399999, // close time
		'2434.19055334', // base asset volume
		308, // number of trades
		'1756.87402397', // taker buy volume
		'28.46694368', // taker buy base asset volume
		'17928899.62484339', // ignore
	];

	it('正しい 12 要素タプルの配列を通す', () => {
		const result = v.safeParse(klineListSchema, [validKline]);
		expect(result.success).toBe(true);
	});

	it('要素数が 12 でないタプルを拒否する', () => {
		const result = v.safeParse(klineListSchema, [[1, '2', '3']]);
		expect(result.success).toBe(false);
	});

	it('型が合わない要素（数値に文字列が混入）を拒否する', () => {
		const result = v.safeParse(klineListSchema, [
			[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
		]);
		expect(result.success).toBe(false);
	});

	it('空配列は許容する（0 件ヒットは正常な応答）', () => {
		const result = v.safeParse(klineListSchema, []);
		expect(result.success).toBe(true);
	});
});
