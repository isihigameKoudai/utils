export type CellPosition = { row: number; col: number };

/**
 * 選択・編集中のセルを表す状態機械。
 *
 * 以前は selectedCell / editingCell / editValue を独立した null 許容
 * フィールドとして持っていたため、「編集中なのに editValue が空」
 * 「editValue だけ残る」「構造変更後に範囲外のセルを指し続ける」といった
 * 不正な状態が型で表現できてしまっていた。
 *
 * 判別可能ユニオンにすることで、取りうる状態を一つに絞り、
 * 不正な組み合わせをコンパイル時に排除する。
 */
export type EditState =
	| { readonly kind: 'idle' } // 何も選択していない
	| { readonly kind: 'selected'; readonly cell: CellPosition } // 選択のみ
	| {
			readonly kind: 'editing';
			readonly cell: CellPosition;
			readonly draft: string;
	  }; // 編集中（下書きを持つ）

export type CsvSpreadsheetState = {
	rows: string[][];
	fileName: string | null;
	edit: EditState;
};
