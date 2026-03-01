import { createFileRoute } from "@tanstack/react-router";
import { IconAndColorSelector } from "@/components/common/selector/icon-and-color-selector";
import { TeleportHeader } from "@/components/layout/header-context";
import MainLayout from "@/components/layout/main-layout";
import { SidebarTrigger } from "@/components/ui/sidebar";
export const Route = createFileRoute("/(authenticated)/(app)/$slug/home")({
	component: RouteComponent,
	beforeLoad({ context }) {
		const { workspace } = context;
		return { workspace };
	},
	loader: async ({ context }) => {
		return {
			workspaceConfig: context.queryClient.ensureQueryData(
				context.trpc.workspace.getWorkspaceConfig.queryOptions(),
			),
		};
	},
});

function RouteComponent() {
	return (
		<div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8">
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<div className="flex items-center justify-center">
				<IconAndColorSelector
					onColorChange={(colorName: string): void => {
						console.log(colorName);
					}}
					onIconChange={(iconName: string): void => {
						console.log(iconName);
					}}
				/>
				<h1 className="font-bold text-3xl tracking-tight">{getGreeting()}</h1>
			</div>
		</div>
	);
}
function Header() {
	return (
		<div className="flex w-full items-center gap-2">
			<SidebarTrigger />
			<span className="font-semibold text-sm">Home</span>
		</div>
	);
}

function getGreeting() {
	const hour = new Date().getHours();
	if (hour < 12) return "Good Morning";
	if (hour < 18) return "Good Afternoon";
	return "Good Evening";
}
