import * as v from 'valibot';

/**
 * Binance klines API の 1 ローソク足を検証するスキーマ。
 *
 * レスポンスは 12 要素のタプル配列（`[ [...], [...] ]`）で返るため、
 * 各要素を位置で検証する。このスキーマの InferOutput を `Trade` 型の
 * 唯一の真実（SSOT）とする。
 *
 * 参照: https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints
 *
 * タプルの意味（インデックス順）:
 *   [0] open time (ms)
 *   [1] open price
 *   [2] high price
 *   [3] low price
 *   [4] close price
 *   [5] volume
 *   [6] close time (ms)
 *   [7] base asset volume
 *   [8] number of trades
 *   [9] taker buy volume
 *   [10] taker buy base asset volume
 *   [11] ignore
 */
export const klineSchema = v.tuple([
	v.number(), // 0: open time (ms)
	v.string(), // 1: open price
	v.string(), // 2: high price
	v.string(), // 3: low price
	v.string(), // 4: close price
	v.string(), // 5: volume
	v.number(), // 6: close time (ms)
	v.string(), // 7: base asset volume
	v.number(), // 8: number of trades
	v.string(), // 9: taker buy volume
	v.string(), // 10: taker buy base asset volume
	v.string(), // 11: ignore
]);

/** klines レスポンス全体（`Trade` の配列）を検証するスキーマ */
export const klineListSchema = v.array(klineSchema);

/** 1 ローソク足。スキーマの出力型を唯一の真実とする */
export type Trade = v.InferOutput<typeof klineSchema>;
