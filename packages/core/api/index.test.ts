import * as v from 'valibot';
import { afterEach, describe, expect, it, vi } from 'vitest';

import api from './index';

describe('api（スキーマ検証付きリクエスト）', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	const buildResponse = (body: unknown, ok = true, status = 200) => ({
		ok,
		status,
		statusText: ok ? 'OK' : 'Bad Request',
		json: () => Promise.resolve(body),
	});

	it('スキーマ版 get は検証済みの値を型安全に返す', async () => {
		const schema = v.object({ id: v.number(), name: v.string() });

		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(buildResponse({ id: 1, name: 'foo' })),
		);

		const result = await api.get(schema, '/test');

		expect(result).toEqual({ id: 1, name: 'foo' });
		const fetchCall = vi.mocked(fetch).mock.calls[0];
		expect(fetchCall[1]).toEqual({ method: 'GET' });
	});

	it('スキーマ版 get は不正な値で throw する', async () => {
		const schema = v.object({ id: v.number(), name: v.string() });

		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(buildResponse({ id: 'not-a-number', name: 'foo' })),
		);

		await expect(api.get(schema, '/test')).rejects.toThrow();
	});

	it('スキーマ版は実行時検証を通した値を返す（input とは異なる output）', async () => {
		const schema = v.pipe(v.string(), v.trim());

		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(buildResponse('  padded  ')),
		);

		const result = await api.get(schema, '/test');

		expect(result).toBe('padded');
	});

	it('従来の型アサーション版 get<T> は後方互換で動く', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(buildResponse({ anything: true })),
		);

		const result = await api.get<{ anything: boolean }>('/test');

		expect(result).toEqual({ anything: true });
	});

	it('HTTP エラーはスキーマの有無にかかわらず throw する', async () => {
		const schema = v.object({ id: v.number() });

		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(buildResponse({}, false, 500)),
		);

		await expect(api.get(schema, '/test')).rejects.toThrow('500');
	});
});
