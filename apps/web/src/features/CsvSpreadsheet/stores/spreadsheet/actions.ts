import { fetchFiles, readCsvFileAsText } from '@utils/core/file';
import type { ActionsProps } from '@utils/modules/i-state';

import { parseCsvRows } from '../../domains/csvSchema';
import { rowsToCsv, serializeCell } from '../../domains/serializeCell';
import {
	addColumn,
	addRow,
	cancelEdit,
	clearCell,
	commitEdit,
	deleteColumn,
	deleteRow,
	moveColumn,
	moveRow,
	selectCell,
	setDraft,
	startEditing,
} from '../../domains/spreadsheet';
import type { queries } from './queries';
import type { CellPosition, CsvSpreadsheetState } from './type';

/**
 * ストアの action は「薄い境界」。
 *
 * ドメインの決定（どう遷移するか・どう並べ替えるか）はすべて
 * domains/spreadsheet.ts の純粋関数が担い、ここではその結果を
 * dispatch するか、副作用（ファイルダイアログ・Blob/ダウンロード）を
 * 実行するだけに留める。
 */
export const actions = {
	selectCell({ state, dispatch }, pos: CellPosition) {
		dispatch('edit', selectCell(state.rows, state.edit, pos));
	},
	startEditing({ state, dispatch }, pos: CellPosition) {
		dispatch('edit', startEditing(state.rows, state.edit, pos));
	},
	setEditValue({ state, dispatch }, value: string) {
		dispatch('edit', setDraft(state.edit, value));
	},
	commitEdit({ state, dispatch }) {
		if (state.edit.kind !== 'editing') return;
		const { rows, edit } = commitEdit(state.rows, state.edit);
		dispatch('rows', rows);
		dispatch('edit', edit);
	},
	cancelEdit({ state, dispatch }) {
		dispatch('edit', cancelEdit(state.edit));
	},
	clearCell({ state, dispatch }, pos: CellPosition) {
		dispatch('rows', clearCell(state.rows, pos));
	},
	addRow({ state, dispatch }) {
		dispatch('rows', addRow(state.rows));
	},
	deleteRow({ state, dispatch }, { row }: { row: number }) {
		if (state.rows.length <= 1) return;
		dispatch('rows', deleteRow(state.rows, row));
		dispatch('edit', { kind: 'idle' });
	},
	addColumn({ state, dispatch }) {
		dispatch('rows', addColumn(state.rows));
	},
	deleteColumn({ state, dispatch }, { col }: { col: number }) {
		if ((state.rows[0]?.length ?? 0) <= 1) return;
		dispatch('rows', deleteColumn(state.rows, col));
		dispatch('edit', { kind: 'idle' });
	},
	moveRow({ state, dispatch }, { from, to }: { from: number; to: number }) {
		if (from === to) return;
		dispatch('rows', moveRow(state.rows, from, to));
		dispatch('edit', { kind: 'idle' });
	},
	moveColumn({ state, dispatch }, { from, to }: { from: number; to: number }) {
		if (from === to) return;
		dispatch('rows', moveColumn(state.rows, from, to));
		dispatch('edit', { kind: 'idle' });
	},
	async loadCSV({ dispatch }) {
		const { files } = await fetchFiles({ accept: '.csv' });
		if (files.length === 0) return;
		const text = await readCsvFileAsText(files[0]);
		const parsed = parseCsvRows(text); // 境界で検証（Result）
		if (!parsed.success) {
			console.error('CSV読み込みに失敗しました:', parsed.issues);
			return;
		}
		dispatch('rows', parsed.output);
		dispatch('fileName', files[0].name);
		dispatch('edit', { kind: 'idle' });
	},
	exportCSV({ state }) {
		if (state.rows.length === 0) return;
		// serializeCell を通さなければ CsvSafeValue[][] にならず、rowsToCsv に渡せない
		const safe = state.rows.map((row) => row.map(serializeCell));
		const csvContent = rowsToCsv(safe);
		const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
		const blob = new Blob([bom, csvContent], {
			type: 'text/csv;charset=utf-8;',
		});
		const link = document.createElement('a');
		const url = URL.createObjectURL(blob);
		link.setAttribute('href', url);
		link.setAttribute(
			'download',
			state.fileName
				? state.fileName.replace(/\.csv$/i, '_edited.csv')
				: 'exported.csv',
		);
		link.style.visibility = 'hidden';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	},
} satisfies ActionsProps<CsvSpreadsheetState, typeof queries>;
