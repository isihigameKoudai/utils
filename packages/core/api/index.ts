import { parse } from 'valibot';

import type { BaseIssue, BaseSchema, InferOutput } from 'valibot';

/** 任意の valibot スキーマ（同期・非同期共通の基底） */
type AnySchema = BaseSchema<unknown, unknown, BaseIssue<unknown>>;

/** 実行時に valibot スキーマか否かを判定する（`~standard` キーの有無で見分ける） */
const isSchema = (value: unknown): value is AnySchema =>
	typeof value === 'object' && value !== null && '~standard' in value;

/** fetch して JSON を取り出す。HTTP エラーは throw する */
const fetchJson = async (
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<unknown> => {
	const response = await fetch(url, options);

	if (!response.ok) {
		throw new Error(`${response.status} ${response.statusText}`);
	}

	return response.json();
};

/** エラーをログして再 throw する共通ラッパ */
const withErrorLog = <T>(fn: () => Promise<T>): Promise<T> =>
	fn().catch((error: unknown) => {
		console.error(error);
		throw error;
	});

/**
 * HTTP リクエスト。レスポンス JSON を `T` として返す（型アサーションのみ）。
 * 実行時検証を行う場合は `get` / `post` 等のスキーマ版オーバーロードを使う。
 *
 * @param url       リクエスト先
 * @param options   fetch オプション
 */
async function request<T = unknown>(
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<T>;

/**
 * スキーマ検証付き HTTP リクエスト。レスポンス JSON を valibot で検証してから返す。
 * 不正な値は ValiError として throw され、型安全な `InferOutput` が返る。
 *
 * @param schema    レスポンスを検証する valibot スキーマ
 * @param url       リクエスト先
 * @param options   fetch オプション
 */
async function request<S extends AnySchema>(
	schema: S,
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<InferOutput<S>>;

async function request(
	arg0: AnySchema | RequestInfo | URL,
	arg1?: RequestInit | RequestInfo | URL,
	arg2?: RequestInit,
): Promise<unknown> {
	if (isSchema(arg0)) {
		return withErrorLog(async () =>
			parse(arg0, await fetchJson(arg1 as RequestInfo | URL, arg2)),
		);
	}
	return withErrorLog(
		async () =>
			(await fetchJson(
				arg0 as RequestInfo | URL,
				arg1 as RequestInit,
			)) as unknown,
	);
}

async function get<T = unknown>(
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<T>;
async function get<S extends AnySchema>(
	schema: S,
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<InferOutput<S>>;
async function get(
	arg0: AnySchema | RequestInfo | URL,
	arg1?: RequestInit | RequestInfo | URL,
	arg2?: RequestInit,
): Promise<unknown> {
	if (isSchema(arg0)) {
		return request(arg0, arg1 as RequestInfo | URL, { ...arg2, method: 'GET' });
	}
	return request(arg0 as RequestInfo | URL, {
		...(arg1 as RequestInit | undefined),
		method: 'GET',
	});
}

async function post<T = unknown>(
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<T>;
async function post<S extends AnySchema>(
	schema: S,
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<InferOutput<S>>;
async function post(
	arg0: AnySchema | RequestInfo | URL,
	arg1?: RequestInit | RequestInfo | URL,
	arg2?: RequestInit,
): Promise<unknown> {
	if (isSchema(arg0)) {
		return request(arg0, arg1 as RequestInfo | URL, {
			...arg2,
			method: 'POST',
		});
	}
	return request(arg0 as RequestInfo | URL, {
		...(arg1 as RequestInit | undefined),
		method: 'POST',
	});
}

async function put<T = unknown>(
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<T>;
async function put<S extends AnySchema>(
	schema: S,
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<InferOutput<S>>;
async function put(
	arg0: AnySchema | RequestInfo | URL,
	arg1?: RequestInit | RequestInfo | URL,
	arg2?: RequestInit,
): Promise<unknown> {
	if (isSchema(arg0)) {
		return request(arg0, arg1 as RequestInfo | URL, { ...arg2, method: 'PUT' });
	}
	return request(arg0 as RequestInfo | URL, {
		...(arg1 as RequestInit | undefined),
		method: 'PUT',
	});
}

async function del<T = unknown>(
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<T>;
async function del<S extends AnySchema>(
	schema: S,
	url: RequestInfo | URL,
	options?: RequestInit,
): Promise<InferOutput<S>>;
async function del(
	arg0: AnySchema | RequestInfo | URL,
	arg1?: RequestInit | RequestInfo | URL,
	arg2?: RequestInit,
): Promise<unknown> {
	if (isSchema(arg0)) {
		return request(arg0, arg1 as RequestInfo | URL, {
			...arg2,
			method: 'DELETE',
		});
	}
	return request(arg0 as RequestInfo | URL, {
		...(arg1 as RequestInit | undefined),
		method: 'DELETE',
	});
}

const api = {
	request,
	get,
	post,
	put,
	delete: del,
};

export default api;
