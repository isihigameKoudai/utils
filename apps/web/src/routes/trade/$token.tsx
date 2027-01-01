import * as v from 'valibot';
import { createFileRoute, notFound } from '@tanstack/react-router';

import { tokenSymbolSchema } from '../../features/Crypto/domains/models/token/scheme';
import { TokenDetailPage } from '../../features/Crypto/pages/TokenDetail';

const TokenDetailRoute = () => {
	const { token } = Route.useRouteContext();
	return <TokenDetailPage token={token} />;
};

export const Route = createFileRoute('/trade/$token')({
	beforeLoad: ({ params: { token } }) => {
		const result = v.safeParse(tokenSymbolSchema, token);
		if (!result.success) {
			throw notFound();
		}
		// 正規化済みの値を context に載せ、コンポーネント側での再パースを省く
		return { token: result.output };
	},
	notFoundComponent: () => {
		return <p>このトークンは対応していません</p>;
	},
	component: TokenDetailRoute,
});
