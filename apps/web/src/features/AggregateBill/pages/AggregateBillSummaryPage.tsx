import { styled } from '@utils/modules/ui/styled';

import { BillBarChart } from '../ui/BillBarChart';
import { BillList } from '../ui/BillList';
import { Header } from '../ui/Header';
import { BillSummaryStore } from '../stores/billSummaryStore';

const Container = styled('div')({
	padding: '2rem',
	height: '100dvh',
	boxSizing: 'border-box',
});

const ButtonGroup = styled('div')({
	display: 'flex',
	gap: '1rem',
	marginBottom: '1rem',
});

const Button = styled('button')({
	padding: '0.5rem 1rem',
	backgroundColor: '#4a90e2',
	color: 'white',
	border: 'none',
	borderRadius: '4px',
	cursor: 'pointer',
	fontSize: '1rem',
	$nest: {
		'&.active': {
			backgroundColor: '#2c5282',
		},
	},
});

const SaveButton = styled('button')({
	padding: '0.5rem 1rem',
	backgroundColor: '#4caf50',
	color: 'white',
	border: 'none',
	borderRadius: '4px',
	cursor: 'pointer',
	fontSize: '1rem',
});

const AggregateBillSummaryPage = () => {
	const { queries, actions } = BillSummaryStore.useStore();

	const handleImport = async () => {
		try {
			await actions.loadSummaryRecords();
		} catch (error) {
			console.error('CSVファイルの読み込みに失敗しました:', error);
		}
	};

	const handleGroupingChange = (type: 'none' | 'store' | 'month') => {
		actions.setGroupingType(type);
	};

	return (
		<>
			<Header />
			<Container>
				<h2>集計結果一覧</h2>
				<ButtonGroup>
					<Button type="button" onClick={handleImport}>
						CSVファイルを読み込む
					</Button>
					<Button
						type="button"
						onClick={() => handleGroupingChange('none')}
						className={queries.groupingType === 'none' ? 'active' : ''}
					>
						個別表示
					</Button>
					<Button
						type="button"
						onClick={() => handleGroupingChange('store')}
						className={queries.groupingType === 'store' ? 'active' : ''}
					>
						店舗ごとに集計
					</Button>
					<Button
						type="button"
						onClick={() => handleGroupingChange('month')}
						className={queries.groupingType === 'month' ? 'active' : ''}
					>
						月ごとに集計
					</Button>
					<SaveButton
						type="button"
						disabled={queries.isEmptySummaryRecords}
						onClick={() => actions.saveStoreSummaryRecords()}
						style={{ opacity: queries.isEmptySummaryRecords ? 0.5 : 1 }}
					>
						店舗別集計CSVを保存
					</SaveButton>
				</ButtonGroup>
				{queries.isEmptySummaryRecords ? (
					<div>データがありません</div>
				) : (
					<>
						<BillBarChart
							bills={queries.summaryRecords}
							groupingType={queries.groupingType}
						/>
						<BillList bills={queries.summaryRecords} />
					</>
				)}
			</Container>
		</>
	);
};

export default AggregateBillSummaryPage;
