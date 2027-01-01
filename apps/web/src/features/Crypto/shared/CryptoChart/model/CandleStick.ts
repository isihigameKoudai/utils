import type { CandlestickData, UTCTimestamp } from 'lightweight-charts';

import type { Trade } from '../../../domains/models/trade/scheme';

export const toCandlestickData = (
	trades: readonly Trade[],
): CandlestickData<UTCTimestamp>[] => {
	return trades.map((trade) => ({
		time: (trade[0] / 1000) as UTCTimestamp,
		open: Number(trade[1]),
		high: Number(trade[2]),
		low: Number(trade[3]),
		close: Number(trade[4]),
	}));
};
