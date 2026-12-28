/**
 * UTF-8 BOM付きCSVファイルをブラウザ上でダウンロードする
 * @param csvContent - CSV文字列
 * @param filename - 保存するファイル名
 */
export const downloadCsv = (csvContent: string, filename: string): void => {
	const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
	const blob = new Blob([bom, csvContent], {
		type: 'text/csv;charset=utf-8;',
	});
	const link = document.createElement('a');

	if (link.download !== undefined) {
		const url = URL.createObjectURL(blob);
		link.setAttribute('href', url);
		link.setAttribute('download', filename);
		link.style.visibility = 'hidden';
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
	}
};
