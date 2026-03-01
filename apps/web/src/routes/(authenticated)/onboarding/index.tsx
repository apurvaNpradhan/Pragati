import { createFileRoute, redirect } from "@tanstack/react-router";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export const Route = createFileRoute("/(authenticated)/onboarding/")({
	component: RouteComponent,
	beforeLoad: async () => {
		const { profileCompleted, name, slug } = useOnboardingStore.getState();

		if (!profileCompleted) {
			throw redirect({
				to: "/onboarding/setup-profile",
			});
		}

		if (!name || !slug) {
			throw redirect({
				to: "/onboarding/workspace",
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
