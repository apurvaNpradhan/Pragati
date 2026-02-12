// src/routes/_authenticated/dashboard.tsx

import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { HeaderProvider } from "@/components/layout/header-context";

export const Route = createFileRoute("/(authenticated)/(app)")({
	beforeLoad: async ({ context }) => {
		if (!context?.session?.user?.onboardingCompleted)
			throw redirect({ to: "/onboarding" });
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
