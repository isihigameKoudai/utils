import { SpreadsheetGrid } from '../../ui/SpreadsheetGrid';
import { Toolbar } from '../../ui/Toolbar';

import { Page, Title } from './style';

export const CsvSpreadsheetPage = () => {
	return (
		<Page>
			<Title>CSV スプレッドシート</Title>
			<Toolbar />
			<SpreadsheetGrid />
		</Page>
	);
};
