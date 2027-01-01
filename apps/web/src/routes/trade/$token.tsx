import * as v from 'valibot';
import { createFileRoute, notFound } from '@tanstack/react-router';

import { tokenSymbolSchema } from '../../features/Crypto/domains/models/token/scheme';
import { TokenDetailPage } from '../../features/Crypto/pages/TokenDetail';

const TokenDetailRoute = () => {
	const { token } = Route.useParams();

	// beforeLoad で検証済みのため、ここでは正規化のみ行う（ValiError は起きない）
	const result = v.parse(tokenSymbolSchema, token);

	return <TokenDetailPage token={result} />;
};

export const Route = createFileRoute('/trade/$token')({
	beforeLoad: ({ params: { token } }) => {
		const result = v.safeParse(tokenSymbolSchema, token);
		if (!result.success) {
			throw notFound();
		}
	},
	notFoundComponent: () => {
		return <p>このトークンは対応していません</p>;
	},
	component: TokenDetailRoute,
});
