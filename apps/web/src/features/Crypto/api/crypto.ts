import api from '@utils/core/api';
import { apiMap } from '@utils/domains/apis/config';

import type { Trade } from '../domains/models/trade/scheme';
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
 * `api.get` のスキーマ版オーバーロードにより、型アサーションに頼らず
 * `InferOutput` として型安全に返る。検証に失敗した場合は ValiError を
 * throw し、不正な値が store へ流れ込むのを防ぐ。
 */
export const fetchTradeDataList = async ({
	symbol,
	baseSymbol = 'USDT',
	interval,
}: CryptoListParams): Promise<CryptoList> => {
	return api.get(
		klineListSchema,
		`${apiMap.binance.url}/api/v3/klines?symbol=${symbol}${baseSymbol}&interval=${interval}&limit=1000`,
	);
};
