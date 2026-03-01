// src/routes/_authenticated/dashboard.tsx

import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { HeaderProvider } from "@/components/layout/header-context";

export const Route = createFileRoute("/(authenticated)/(app)")({
	beforeLoad: async ({ context }) => {
		if (!context?.session?.user?.onboardingCompleted)
			throw redirect({ to: "/onboarding" });
		if (
			context.session.user.onboardingCompleted &&
			!context.session.session.activeOrganization?.id
		)
			throw redirect({ to: "/onboarding/complete" });
	},
	component: RouteComponent,
});
function RouteComponent() {
	return (
		<>
			<HeaderProvider>
				<Outlet />
			</HeaderProvider>
		</>
	);
}
