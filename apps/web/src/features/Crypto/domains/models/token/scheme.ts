import * as v from 'valibot';

import { SYMBOLS } from '../../constants';

/**
 * TokenSymbol を検証するスキーマ。
 *
 * URL パラメータ（大文字小文字を問わず受け取る）を許容するため、
 * pipe で `toUpperCase` してから picklist で SYMBOLS に含まれるかを検証し、
 * 正規化された大文字のシンボルを出力する。
 *
 * 例: "btc" → "BTC"（valid）、"foo" → ValiError
 */
export const tokenSymbolSchema = v.pipe(
	v.string(),
	v.toUpperCase(),
	v.picklist(SYMBOLS),
);
