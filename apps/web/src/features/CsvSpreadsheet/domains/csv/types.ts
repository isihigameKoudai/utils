declare const __brand: unique symbol;

type Brand<T, B extends string> = T & { readonly [__brand]: B };

/**
 * フォーミュラインジェクション（先頭が `= + - @ タブ CR`）対策を施し、
 * CSV 出力に安全なセル値であることを型で保証するためのブランド型。
 *
 * 生の string（`string[][]` のセル）と「無害化済みの string」は
 * 実行時には同じ string だが、CsvSafeValue でない限り CSV 化関数
 * （rowsToCsv）に渡せないようにする。
 */
export type CsvSafeValue = Brand<string, 'CsvSafeValue'>;
