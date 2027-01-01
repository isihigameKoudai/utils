import * as v from 'valibot';
import api from '@utils/core/api';
import { apiMap } from '@utils/domains/apis/config';

import type { Trade } from '../shared/CryptoChart/model/CandleStick';
import { klineListSchema } from '../domains/models/trade/scheme';

interface CryptoListParams {
	symbol: string;
	baseSymbol?: string;
	interval:
		| '1m'
		| '3m'
		| '5m'
		| '15m'
		| '30m'
		| '1h'
		| '2h'
		| '4h'
		| '6h'
		| '8h'
		| '12h'
		| '1d'
		| '3d'
		| '1w'
		| '1M';
}

type CryptoList = Trade[];

/**
 * Binance の klines API からローソク足データを取得し、
 * レスポンスを valibot スキーマで検証してから返す。
 *
 * 生レスポンスは `unknown` として受け取り、`klineListSchema` で
 * 12 要素タプルの配列であることを実行時に保証する。検証に失敗した
 * 場合は ValiError を throw し、不正な値が store へ流れ込むのを防ぐ。
 */
export const fetchTradeDataList = async ({
	symbol,
	baseSymbol = 'USDT',
	interval,
}: CryptoListParams): Promise<CryptoList> => {
	const response = await api.get<unknown>(
		`${apiMap.binance.url}/api/v3/klines?symbol=${symbol}${baseSymbol}&interval=${interval}&limit=1000`,
	);

	// 外部 I/O の値をここで境界検証する（型アサーションの `as T` に頼らない）
	return v.parse(klineListSchema, response) as CryptoList;
};
