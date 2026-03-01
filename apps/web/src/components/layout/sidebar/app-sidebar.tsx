import { useQuery } from "@tanstack/react-query";
import { useLoaderData, useNavigate, useParams } from "@tanstack/react-router";
import { Home, Kanban } from "lucide-react";
import type React from "react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouteActive } from "@/hooks/use-active-route";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";
import { NavUser } from "./nav-user";
import { NavWorkspace } from "./nav-workspace";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { data } = useQuery({
		...sessionQueryOptions,
	});

	const { workspace, session } = useLoaderData({
		from: "/(authenticated)/(app)/$slug",
	});
	const isActive = useRouteActive();
	const navigate = useNavigate();
	if (!data?.user) {
		return null;
	}

	return (
		<Sidebar collapsible="icon" {...props} variant="inset">
			<SidebarHeader className="p-0">
				<div className="flex flex-row items-center gap-2">
					{session?.activeOrganization && (
						<NavWorkspace activeWorkspaceId={workspace.id} />
					)}
				</div>{" "}
			</SidebarHeader>
			<SidebarContent className="mt-5 flex flex-col gap-5 text-muted-foreground">
				<SidebarGroup className="p-0">
					<SidebarGroupContent className="flex flex-col gap-1">
						<SidebarMenuButton
							title="Home"
							isActive={isActive(`/${workspace.slug}/home`)}
							onClick={() =>
								navigate({
									to: "/$slug/home",
									params: {
										slug: workspace.slug,
									},
								})
							}
						>
							<Home />
							Home
						</SidebarMenuButton>
						<SidebarMenuButton
							title="Projects"
							isActive={isActive(`/${workspace.slug}/projects`)}
							onClick={() =>
								navigate({
									to: "/$slug/projects",
									params: {
										slug: workspace.slug,
									},
								})
							}
						>
							<Kanban />
							Projects
						</SidebarMenuButton>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
