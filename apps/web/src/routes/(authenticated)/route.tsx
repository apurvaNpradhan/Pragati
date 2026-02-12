import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { HeaderProvider } from "@/components/layout/header-context";
import { sessionQueryOptions } from "@/lib/auth-client";

export const Route = createFileRoute("/(authenticated)")({
	component: RouteComponent,
	beforeLoad: async ({ context, location }) => {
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
	return (
		<>
			<HeaderProvider>
				<Outlet />
			</HeaderProvider>
		</>
	);
}
