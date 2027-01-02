import { describe, expect, it, vi } from 'vitest';

import type { Dispatch } from '@utils/modules/i-state';

import { parseCsvRows } from '../../domains/csvSchema';
import {
	cellExists,
	clearCell,
	commitEdit,
	addColumn,
	addRow,
	deleteColumn,
	deleteRow,
	moveColumn,
	moveRow,
	selectCell,
	setDraft,
	startEditing,
} from '../../domains/spreadsheet';
import {
	actions,
	type CellPosition,
	type CsvSpreadsheetState,
	queries,
	serializeCell,
} from '.';

const makeState = (
	overrides: Partial<CsvSpreadsheetState> = {},
): CsvSpreadsheetState => ({
	rows: [],
	fileName: null,
	edit: { kind: 'idle' },
	...overrides,
});

const makeCtx = (initial: Partial<CsvSpreadsheetState> = {}) => {
	let state = makeState(initial);
	const dispatch = vi.fn(
		<K extends keyof CsvSpreadsheetState>(
			key: K,
			value: CsvSpreadsheetState[K],
		) => {
			state = { ...state, [key]: value };
		},
	) as unknown as Dispatch<CsvSpreadsheetState>;
	return {
		get ctx() {
			return { state, queries: {} as never, dispatch };
		},
		getState: () => state,
		dispatch,
	};
};

const SAMPLE_ROWS = [
	['名前', '年齢', '職業'],
	['山田太郎', '28', 'エンジニア'],
	['佐藤花子', '34', 'デザイナー'],
];

describe('serializeCell', () => {
	it('特殊文字を含まない値はそのまま返す', () => {
		expect(serializeCell('hello')).toBe('hello');
	});

	it('カンマを含む値はダブルクォートで囲む', () => {
		expect(serializeCell('a,b')).toBe('"a,b"');
	});

	it('ダブルクォートを含む値はクォート内でエスケープし囲む', () => {
		expect(serializeCell('say "hello"')).toBe('"say ""hello"""');
	});

	it('改行を含む値はダブルクォートで囲む', () => {
		expect(serializeCell('line1\nline2')).toBe('"line1\nline2"');
	});

	it('空文字列はそのまま返す', () => {
		expect(serializeCell('')).toBe('');
	});

	it('= で始まる値は数式として解釈されないよう無害化する', () => {
		expect(serializeCell('=2+2')).toBe("'=2+2");
	});

	it('+ や - で始まる値も無害化する', () => {
		expect(serializeCell('+1+1')).toBe("'+1+1");
		expect(serializeCell('-2+3')).toBe("'-2+3");
	});

	it('@ で始まる値も無害化する', () => {
		expect(serializeCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
	});
});

describe('純粋関数（domains/spreadsheet）', () => {
	describe('cellExists', () => {
		it('範囲内のセルは true を返す', () => {
			expect(cellExists(SAMPLE_ROWS, { row: 1, col: 2 })).toBe(true);
		});

		it('範囲外のセルは false を返す', () => {
			expect(cellExists(SAMPLE_ROWS, { row: 99, col: 0 })).toBe(false);
			expect(cellExists(SAMPLE_ROWS, { row: 0, col: 99 })).toBe(false);
		});
	});

	describe('selectCell', () => {
		it('実在するセルを選択する', () => {
			expect(
				selectCell(SAMPLE_ROWS, { kind: 'idle' }, { row: 2, col: 1 }),
			).toEqual({ kind: 'selected', cell: { row: 2, col: 1 } });
		});

		it('範囲外なら現在の状態を変えない', () => {
			const current = { kind: 'selected' as const, cell: { row: 0, col: 0 } };
			expect(selectCell(SAMPLE_ROWS, current, { row: 99, col: 99 })).toBe(
				current,
			);
		});
	});

	describe('startEditing', () => {
		it('実在するセルの下書きを既存値で開始する', () => {
			expect(
				startEditing(SAMPLE_ROWS, { kind: 'idle' }, { row: 1, col: 0 }),
			).toEqual({
				kind: 'editing',
				cell: { row: 1, col: 0 },
				draft: '山田太郎',
			});
		});

		it('範囲外なら開始しない', () => {
			expect(
				startEditing(SAMPLE_ROWS, { kind: 'idle' }, { row: 99, col: 99 }),
			).toEqual({ kind: 'idle' });
		});
	});

	describe('setDraft', () => {
		it('編集中なら下書きを更新する', () => {
			const editing = startEditing(
				SAMPLE_ROWS,
				{ kind: 'idle' },
				{
					row: 1,
					col: 0,
				},
			);
			expect(setDraft(editing, '変更後')).toEqual({
				kind: 'editing',
				cell: { row: 1, col: 0 },
				draft: '変更後',
			});
		});

		it('編集中でなければ no-op', () => {
			const selected = { kind: 'selected' as const, cell: { row: 0, col: 0 } };
			expect(setDraft(selected, 'x')).toBe(selected);
		});
	});

	describe('commitEdit', () => {
		it('下書きをセルへ書き込み、選択状態に戻す', () => {
			const { rows, edit } = commitEdit(SAMPLE_ROWS, {
				kind: 'editing',
				cell: { row: 1, col: 0 },
				draft: '田中一郎',
			});
			expect(rows[1][0]).toBe('田中一郎');
			expect(edit).toEqual({ kind: 'selected', cell: { row: 1, col: 0 } });
			expect(rows[1][1]).toBe('28');
		});

		it('編集中でなければ rows を書き換えない', () => {
			const { rows, edit } = commitEdit(SAMPLE_ROWS, { kind: 'idle' });
			expect(rows).toBe(SAMPLE_ROWS);
			expect(edit).toEqual({ kind: 'idle' });
		});
	});

	describe('deleteRow / deleteColumn', () => {
		it('最後の 1 行は削除しない', () => {
			expect(deleteRow([['a']], 0)).toEqual([['a']]);
		});

		it('最後の 1 列は削除しない', () => {
			expect(deleteColumn([['a'], ['b']], 0)).toEqual([['a'], ['b']]);
		});
	});

	describe('moveRow / moveColumn', () => {
		it('from === to なら元の配列を返す', () => {
			expect(moveRow(SAMPLE_ROWS, 1, 1)).toBe(SAMPLE_ROWS);
			expect(moveColumn(SAMPLE_ROWS, 1, 1)).toBe(SAMPLE_ROWS);
		});

		it('行移動', () => {
			expect(moveRow(SAMPLE_ROWS, 0, 2)[0][0]).toBe('山田太郎');
		});

		it('列移動', () => {
			expect(moveColumn(SAMPLE_ROWS, 0, 2)[0]).toEqual([
				'年齢',
				'職業',
				'名前',
			]);
		});
	});

	describe('clearCell / addRow / addColumn', () => {
		it('clearCell は対象セルのみ空文字にする', () => {
			expect(clearCell(SAMPLE_ROWS, { row: 1, col: 2 })[1][2]).toBe('');
			expect(clearCell(SAMPLE_ROWS, { row: 1, col: 2 })[0][0]).toBe('名前');
		});

		it('addRow は列数に合わせた空行を追加する', () => {
			expect(addRow(SAMPLE_ROWS)).toHaveLength(4);
			expect(addRow(SAMPLE_ROWS)[3]).toEqual(['', '', '']);
		});

		it('addColumn は全行に空列を追加する', () => {
			expect(addColumn(SAMPLE_ROWS)[0]).toEqual(['名前', '年齢', '職業', '']);
		});
	});
});

describe('csvSchema（境界検証）', () => {
	it('矩形の CSV は通す', () => {
		const result = parseCsvRows('a,b\nc,d');
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.output).toEqual([
				['a', 'b'],
				['c', 'd'],
			]);
		}
	});

	it('空の CSV は弾く', () => {
		expect(parseCsvRows('').success).toBe(false);
	});

	it('列数が不揃いな CSV は弾く', () => {
		expect(parseCsvRows('a,b\nc').success).toBe(false);
	});
});

describe('queries', () => {
	it('rows: 現在の行配列を返す', () => {
		const state = makeState({ rows: SAMPLE_ROWS });
		expect(queries.rows(state)).toBe(SAMPLE_ROWS);
	});

	it('hasData: rows が空のとき false を返す', () => {
		expect(queries.hasData(makeState())).toBe(false);
	});

	it('hasData: rows が存在するとき true を返す', () => {
		expect(queries.hasData(makeState({ rows: SAMPLE_ROWS }))).toBe(true);
	});

	it('rowCount: 行数を返す', () => {
		expect(queries.rowCount(makeState({ rows: SAMPLE_ROWS }))).toBe(3);
	});

	it('colCount: 列数を返す', () => {
		expect(queries.colCount(makeState({ rows: SAMPLE_ROWS }))).toBe(3);
	});

	it('colCount: rows が空のとき 0 を返す', () => {
		expect(queries.colCount(makeState())).toBe(0);
	});

	it('selectedCell: 選択中のセル位置を返す', () => {
		const pos: CellPosition = { row: 1, col: 2 };
		expect(
			queries.selectedCell(
				makeState({ edit: { kind: 'selected', cell: pos } }),
			),
		).toEqual(pos);
	});

	it('selectedCell: 編集中も選択セルを返す', () => {
		const pos: CellPosition = { row: 0, col: 0 };
		expect(
			queries.selectedCell(
				makeState({ edit: { kind: 'editing', cell: pos, draft: 'x' } }),
			),
		).toEqual(pos);
	});

	it('editingCell: 編集中のセル位置を返す', () => {
		const pos: CellPosition = { row: 0, col: 0 };
		expect(
			queries.editingCell(
				makeState({ edit: { kind: 'editing', cell: pos, draft: '' } }),
			),
		).toEqual(pos);
	});

	it('editingCell: 選択のみなら null', () => {
		expect(
			queries.editingCell(
				makeState({ edit: { kind: 'selected', cell: { row: 0, col: 0 } } }),
			),
		).toBeNull();
	});

	it('editValue: 編集中の値を返す', () => {
		expect(
			queries.editValue(
				makeState({
					edit: { kind: 'editing', cell: { row: 0, col: 0 }, draft: 'test' },
				}),
			),
		).toBe('test');
	});

	it('fileName: ファイル名を返す', () => {
		expect(queries.fileName(makeState({ fileName: 'data.csv' }))).toBe(
			'data.csv',
		);
	});
});

describe('actions', () => {
	describe('selectCell', () => {
		it('選択状態を更新する', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			const pos: CellPosition = { row: 2, col: 1 };
			actions.selectCell(ctx, pos);
			expect(getState().edit).toEqual({ kind: 'selected', cell: pos });
		});

		it('境界外のセルは選択しない', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.selectCell(ctx, { row: 99, col: 99 });
			expect(getState().edit).toEqual({ kind: 'idle' });
		});
	});

	describe('startEditing', () => {
		it('編集状態を開始し既存値を下書きにセットする', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.startEditing(ctx, { row: 1, col: 0 });
			expect(getState().edit).toEqual({
				kind: 'editing',
				cell: { row: 1, col: 0 },
				draft: '山田太郎',
			});
		});

		it('存在しないセルでは編集を開始しない', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.startEditing(ctx, { row: 99, col: 99 });
			expect(getState().edit).toEqual({ kind: 'idle' });
		});
	});

	describe('setEditValue', () => {
		it('下書きを更新する', () => {
			const { ctx, getState } = makeCtx({
				edit: { kind: 'editing', cell: { row: 0, col: 0 }, draft: 'old' },
			});
			actions.setEditValue(ctx, 'new value');
			expect(getState().edit).toEqual({
				kind: 'editing',
				cell: { row: 0, col: 0 },
				draft: 'new value',
			});
		});
	});

	describe('commitEdit', () => {
		it('下書きを書き込み選択状態へ戻す', () => {
			const { ctx, getState } = makeCtx({
				rows: SAMPLE_ROWS,
				edit: { kind: 'editing', cell: { row: 1, col: 0 }, draft: '田中一郎' },
			});
			actions.commitEdit(ctx);
			expect(getState().rows[1][0]).toBe('田中一郎');
			expect(getState().edit).toEqual({
				kind: 'selected',
				cell: { row: 1, col: 0 },
			});
		});

		it('編集中でないときは何もしない', () => {
			const { ctx, dispatch } = makeCtx({ rows: SAMPLE_ROWS });
			actions.commitEdit(ctx);
			expect(dispatch).not.toHaveBeenCalled();
		});
	});

	describe('cancelEdit', () => {
		it('編集中なら選択状態に戻す', () => {
			const { ctx, getState } = makeCtx({
				edit: { kind: 'editing', cell: { row: 0, col: 0 }, draft: '途中入力' },
			});
			actions.cancelEdit(ctx);
			expect(getState().edit).toEqual({
				kind: 'selected',
				cell: { row: 0, col: 0 },
			});
		});
	});

	describe('clearCell', () => {
		it('指定セルの値を空文字にする', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.clearCell(ctx, { row: 1, col: 2 });
			expect(getState().rows[1][2]).toBe('');
		});

		it('他のセルの値を変更しない', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.clearCell(ctx, { row: 1, col: 0 });
			expect(getState().rows[0][0]).toBe('名前');
			expect(getState().rows[1][1]).toBe('28');
		});
	});

	describe('addRow', () => {
		it('末尾に空の行を追加する', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.addRow(ctx);
			expect(getState().rows).toHaveLength(4);
			expect(getState().rows[3]).toEqual(['', '', '']);
		});
	});

	describe('deleteRow', () => {
		it('指定行を削除する', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.deleteRow(ctx, { row: 1 });
			expect(getState().rows).toHaveLength(2);
			expect(getState().rows[1][0]).toBe('佐藤花子');
		});

		it('削除後に選択・編集をリセットする', () => {
			const { ctx, getState } = makeCtx({
				rows: SAMPLE_ROWS,
				edit: { kind: 'selected', cell: { row: 1, col: 0 } },
			});
			actions.deleteRow(ctx, { row: 1 });
			expect(getState().edit).toEqual({ kind: 'idle' });
		});

		it('行が 1 行しかない場合は削除しない', () => {
			const { ctx, dispatch } = makeCtx({ rows: [['a', 'b']] });
			actions.deleteRow(ctx, { row: 0 });
			expect(dispatch).not.toHaveBeenCalled();
		});
	});

	describe('addColumn', () => {
		it('全行に空の列を追加する', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.addColumn(ctx);
			expect(getState().rows[0]).toHaveLength(4);
			expect(getState().rows[0][3]).toBe('');
			expect(getState().rows[1][3]).toBe('');
		});
	});

	describe('deleteColumn', () => {
		it('指定列を全行から削除する', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.deleteColumn(ctx, { col: 1 });
			expect(getState().rows[0]).toEqual(['名前', '職業']);
			expect(getState().rows[1]).toEqual(['山田太郎', 'エンジニア']);
		});

		it('列が 1 列しかない場合は削除しない', () => {
			const { ctx, dispatch } = makeCtx({ rows: [['a'], ['b']] });
			actions.deleteColumn(ctx, { col: 0 });
			expect(dispatch).not.toHaveBeenCalled();
		});
	});

	describe('moveRow', () => {
		it('from === to のとき何もしない', () => {
			const { ctx, dispatch } = makeCtx({ rows: SAMPLE_ROWS });
			actions.moveRow(ctx, { from: 1, to: 1 });
			expect(dispatch).not.toHaveBeenCalled();
		});

		it('行を下方向に移動する（0 → 2）', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.moveRow(ctx, { from: 0, to: 2 });
			expect(getState().rows[0][0]).toBe('山田太郎');
			expect(getState().rows[1][0]).toBe('佐藤花子');
			expect(getState().rows[2][0]).toBe('名前');
		});

		it('移動後に選択・編集をリセットする', () => {
			const { ctx, getState } = makeCtx({
				rows: SAMPLE_ROWS,
				edit: { kind: 'selected', cell: { row: 0, col: 0 } },
			});
			actions.moveRow(ctx, { from: 0, to: 2 });
			expect(getState().edit).toEqual({ kind: 'idle' });
		});
	});

	describe('moveColumn', () => {
		it('列を右方向に移動する（0 → 2）', () => {
			const { ctx, getState } = makeCtx({ rows: SAMPLE_ROWS });
			actions.moveColumn(ctx, { from: 0, to: 2 });
			expect(getState().rows[0]).toEqual(['年齢', '職業', '名前']);
			expect(getState().rows[1]).toEqual(['28', 'エンジニア', '山田太郎']);
		});

		it('移動後に選択・編集をリセットする', () => {
			const { ctx, getState } = makeCtx({
				rows: SAMPLE_ROWS,
				edit: { kind: 'selected', cell: { row: 0, col: 0 } },
			});
			actions.moveColumn(ctx, { from: 0, to: 2 });
			expect(getState().edit).toEqual({ kind: 'idle' });
		});
	});

	describe('exportCSV', () => {
		it('rows が空のときは何も実行しない', () => {
			const { ctx, dispatch } = makeCtx();
			actions.exportCSV(ctx);
			expect(dispatch).not.toHaveBeenCalled();
		});
	});
});
