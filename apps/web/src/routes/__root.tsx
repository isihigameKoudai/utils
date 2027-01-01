import { lazy, Suspense } from 'react';
import { createRootRoute, Outlet } from '@tanstack/react-router';

import { RootLayout } from '@/shared/layouts/RootLayout';

const TanStackRouterDevtools = import.meta.env.DEV
	? lazy(() =>
			import('@tanstack/router-devtools').then((res) => ({
				default: res.TanStackRouterDevtools,
			})),
		)
	: () => null;

export const Route = createRootRoute({
	component: () => (
		<>
			<RootLayout>
				<Outlet />
			</RootLayout>
			<Suspense>
				<TanStackRouterDevtools />
			</Suspense>
		</>
	),
});
