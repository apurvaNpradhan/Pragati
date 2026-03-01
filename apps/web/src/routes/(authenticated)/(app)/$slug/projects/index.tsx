import { createFileRoute } from "@tanstack/react-router";
import { TeleportHeader } from "@/components/layout/header-context";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
	ProjectList,
	ProjectListSkeleton,
} from "@/features/project/components/project-list";

export const Route = createFileRoute("/(authenticated)/(app)/$slug/projects/")({
	loader: async ({ context }) => {
		const { queryClient, trpc } = context;
		const projects = queryClient.ensureQueryData(
			trpc.project.getAll.queryOptions(),
		);
		const statuses = queryClient.ensureQueryData(
			trpc.projectStatus.getAll.queryOptions(),
		);
		return Promise.all([projects, statuses]);
	},
	component: () => (
		<div className="flex w-full flex-col p-4">
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<ProjectList />
		</div>
	),
	pendingComponent: () => (
		<div className="flex w-full flex-col p-4">
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<ProjectListSkeleton />
		</div>
	),
});

function Header() {
	return (
		<div className="flex w-full items-center gap-2">
			<SidebarTrigger />
			<span className="font-semibold text-sm">Projects</span>
		</div>
	);
}
