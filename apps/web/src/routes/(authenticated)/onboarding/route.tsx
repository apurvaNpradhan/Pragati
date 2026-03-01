// src/routes/_authenticated/onboarding.tsx
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/(authenticated)/onboarding")({
	beforeLoad: async ({ context }) => {
		// If user already completed onboarding, redirect to dashboard
		if (context?.session?.user?.onboardingCompleted) {
			throw redirect({
				to: "/$slug/home",
				params: {
					slug: context.session.session.activeOrganization?.slug ?? "",
				},
			});
		}
	},
	component: OnboardingPage,
});

function OnboardingPage() {
	return <Outlet />;
}
