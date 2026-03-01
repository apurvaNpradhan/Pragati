import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import MainLayout from "@/components/layout/main-layout";
import {
	authClient,
	sessionQueryOptions,
	workspacesQueryOptions,
} from "@/lib/auth-client";

export const Route = createFileRoute("/(authenticated)/(app)/$slug")({
	beforeLoad: async ({ params, context }) => {
		const { slug } = params;
		const { queryClient } = context;

		const [workspacesResponse, sessionResponse] = await Promise.all([
			queryClient.ensureQueryData(workspacesQueryOptions),
			queryClient.ensureQueryData(sessionQueryOptions),
		]);

		const workspaces = workspacesResponse.data;
		const session = sessionResponse?.session;

		if (!session) {
			throw redirect({ to: "/" });
		}

		const targetWorkspace = workspaces?.find((w) => w.slug === slug);
		if (!targetWorkspace) {
			throw redirect({
				to: "/",
			});
		}

		const currentActiveId = session.activeOrganization?.id;
		const customActiveId = session.activeOrganization?.id;

		const isActive =
			currentActiveId === targetWorkspace.id ||
			customActiveId === targetWorkspace.id;

		if (!isActive) {
			const { error } = await authClient.organization.setActive({
				organizationId: targetWorkspace.id,
			});

			if (!error) {
				await queryClient.invalidateQueries({
					queryKey: ["session"],
				});
				const updatedSessionResponse =
					await queryClient.fetchQuery(sessionQueryOptions);
				return {
					workspace: targetWorkspace,
					session: updatedSessionResponse?.session,
				};
			}
		}

		return {
			workspace: targetWorkspace,
			session: session,
		};
	},
	loader: ({ context }) => {
		const { workspace, session } = context;
		return { workspace, session };
	},
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<MainLayout>
			<Outlet />
		</MainLayout>
	);
}
