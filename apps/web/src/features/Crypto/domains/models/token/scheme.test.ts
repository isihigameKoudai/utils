import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { tokenSymbolSchema } from './scheme';

describe('tokenSymbolSchema（URL パラメータ検証）', () => {
	it('大文字の有効なシンボルを通す', () => {
		const result = v.safeParse(tokenSymbolSchema, 'BTC');
		expect(result.success).toBe(true);
		if (result.success) expect(result.output).toBe('BTC');
	});

	it('小文字のシンボルを正規化して大文字で返す', () => {
		const result = v.safeParse(tokenSymbolSchema, 'btc');
		expect(result.success).toBe(true);
		if (result.success) expect(result.output).toBe('BTC');
	});

	it('対応していないシンボルを拒否する', () => {
		const result = v.safeParse(tokenSymbolSchema, 'FOO');
		expect(result.success).toBe(false);
	});

	it('空文字列を拒否する', () => {
		const result = v.safeParse(tokenSymbolSchema, '');
		expect(result.success).toBe(false);
	});
});
