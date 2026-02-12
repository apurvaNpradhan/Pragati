import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/(authenticated)/onboarding/")({
	component: RouteComponent,
	beforeLoad: async () => {
		throw redirect({
			to: "/onboarding/complete",
		});
	},
});

function RouteComponent() {
	return <div>Hello "/(authenticated)/onboarding/"!</div>;
}
