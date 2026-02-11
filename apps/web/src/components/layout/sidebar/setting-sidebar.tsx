import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate, useParams, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, Settings } from "lucide-react";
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

export function SettingSidebar({
	...props
}: React.ComponentProps<typeof Sidebar>) {
	const { data: session } = useSuspenseQuery(sessionQueryOptions);
	const user = session?.user;
	const isActive = useRouteActive();
	const navigate = useNavigate();

	const onBack = () => {
		navigate({ to: "/home" });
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
							isActive={isActive("/settings/account/profile")}
							onClick={() =>
								navigate({
									to: "/settings/account/profile",
								})
							}
						>
							<Avatar className="h-6 w-6 rounded-full border">
								<AvatarImage src={user?.image ?? ""} alt={user?.name} />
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
							isActive={isActive("/settings/account/preferences")}
							onClick={() =>
								navigate({
									to: "/settings/account/preferences",
								})
							}
						>
							<Settings />
							Preferences
						</SidebarMenuButton>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
