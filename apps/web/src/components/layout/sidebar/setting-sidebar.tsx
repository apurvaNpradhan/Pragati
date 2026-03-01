import { useSuspenseQuery } from "@tanstack/react-query";
import {
	useLoaderData,
	useNavigate,
	useParams,
	useRouterState,
} from "@tanstack/react-router";
import { ArrowLeft, Settings, Settings2, TagIcon, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenuButton,
} from "@/components/ui/sidebar";
import { useRouteActive } from "@/hooks/use-active-route";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";
import { getImageUrl } from "@/lib/get-r2-image-url";

export function SettingSidebar({
	...props
}: React.ComponentProps<typeof Sidebar>) {
	const { workspace } = useLoaderData({ from: "/(authenticated)/(app)/$slug" });
	const { data: session } = useSuspenseQuery(sessionQueryOptions);
	const user = session?.user;
	const isActive = useRouteActive();
	const navigate = useNavigate();

	const onBack = () => {
		navigate({ to: "/$slug/home", params: { slug: workspace.slug } });
	};
	return (
		<Sidebar collapsible="offcanvas" variant="inset" {...props}>
			<SidebarHeader className="px-0">
				<SidebarMenuButton
					onClick={() => {
						onBack();
					}}
				>
					<ArrowLeft />
					<span>Back to app</span>
				</SidebarMenuButton>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup className="p-0">
					<SidebarGroupLabel className="font-medium text-muted-foreground/80">
						Account
					</SidebarGroupLabel>
					<SidebarGroupContent className="flex flex-col gap-1">
						<SidebarMenuButton
							isActive={isActive(`${workspace.slug}/settings/account/profile`)}
							onClick={() =>
								navigate({
									to: "/$slug/settings/account/profile",
									params: { slug: workspace.slug },
								})
							}
						>
							<Avatar className="h-6 w-6 rounded-full border">
								<AvatarImage
									src={getImageUrl(user?.image ?? "")}
									alt={user?.name}
								/>
								<AvatarFallback className="rounded-full text-[10px]">
									{user?.name
										?.split(" ")
										.map((name) => name.charAt(0))
										.join("")}
								</AvatarFallback>
							</Avatar>
							<span className="font-medium">{user?.name}</span>
						</SidebarMenuButton>
						<SidebarMenuButton
							isActive={isActive(
								`${workspace.slug}/settings/account/preferences`,
							)}
							onClick={() =>
								navigate({
									to: "/$slug/settings/account/preferences",
									params: { slug: workspace.slug },
								})
							}
						>
							<Settings />
							Preferences
						</SidebarMenuButton>
					</SidebarGroupContent>
				</SidebarGroup>

				<SidebarGroup className="p-0">
					<SidebarGroupLabel className="font-medium text-muted-foreground/80">
						Workspace
					</SidebarGroupLabel>
					<SidebarGroupContent className="flex flex-col gap-1">
						<SidebarMenuButton
							isActive={isActive(
								`${workspace.slug}/settings/workspace/general`,
							)}
							onClick={() =>
								navigate({
									to: "/$slug/settings/workspace/general",
									params: { slug: workspace.slug },
								})
							}
						>
							<Settings2 />
							General
						</SidebarMenuButton>
						<SidebarMenuButton
							isActive={isActive(
								`${workspace.slug}/settings/workspace/project-statuses`,
							)}
							onClick={() =>
								navigate({
									to: "/$slug/settings/workspace/project-statuses",
									params: { slug: workspace.slug },
								})
							}
						>
							<TagIcon />
							Project Statuses
						</SidebarMenuButton>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
