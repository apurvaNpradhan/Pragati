import { createFileRoute, redirect } from "@tanstack/react-router";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export const Route = createFileRoute("/(authenticated)/onboarding/")({
	component: RouteComponent,
	beforeLoad: async () => {
		const { profileCompleted, step1Completed } = useOnboardingStore.getState();

		if (!profileCompleted) {
			throw redirect({
				to: "/onboarding/setup-profile",
			});
		}

		if (!step1Completed) {
			throw redirect({
				to: "/onboarding/step-1",
			});
		}

		throw redirect({
			to: "/onboarding/complete",
		});
	},
});

function RouteComponent() {
	return <div>Hello "/(authenticated)/onboarding/"!</div>;
}
