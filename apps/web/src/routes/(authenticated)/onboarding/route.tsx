// src/routes/_authenticated/onboarding.tsx
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/(authenticated)/onboarding")({
	beforeLoad: async ({ context }) => {
		// If user already completed onboarding, redirect to dashboard
		if (context?.session?.user?.onboardingCompleted) {
			throw redirect({ to: "/home" });
		}
	},
	component: OnboardingPage,
});

function OnboardingPage() {
	return <Outlet />;
}
