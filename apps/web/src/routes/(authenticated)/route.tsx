import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { HeaderProvider } from "@/components/layout/header-context";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { sessionQueryOptions } from "@/lib/auth-client";

export const Route = createFileRoute("/(authenticated)")({
	component: RouteComponent,
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (!session?.session) {
			redirect({
				to: "/sign-in",
				throw: true,
			});
		}

		return {
			session,
		};
	},
});

function RouteComponent() {
	const { session } = Route.useRouteContext();

	useEffect(() => {
		if (session?.session && !session.user?.onboardingCompleted) {
			useOnboardingStore.setState({
				profileCompleted: false,
				step1Completed: false,
			});
		}
	}, [session]);

	return (
		<>
			<HeaderProvider>
				<Outlet />
			</HeaderProvider>
		</>
	);
}
