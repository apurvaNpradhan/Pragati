import { useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Outlet,
	useLoaderData,
	useNavigate,
} from "@tanstack/react-router";
import { EllipsisVertical, Trash } from "lucide-react";
import { RenderIcon } from "@/components/common/selector/icon-and-color-selector";
import { TeleportHeader } from "@/components/layout/header-context";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PrioritySelector } from "@/features/project/components/priority-selector";
import { StatusSelector } from "@/features/project/components/status-selector";
import {
	type RouterOutputs,
	useUpdateProject,
} from "@/features/project/hooks/use-projects";
import { useModal } from "@/stores/modal-store";
import { trpc } from "@/utils/trpc";

export const Route = createFileRoute(
	"/(authenticated)/(app)/$slug/projects/$id",
)({
	component: RouteComponent,
});

function Header({
	data,
	isPending,
	id,
	slug,
}: {
	data?: RouterOutputs["project"]["getOverview"];
	isPending: boolean;
	id: string;
	slug: string;
}) {
	useLoaderData({
		from: "/(authenticated)/(app)/$slug",
	});
	const updateProject = useUpdateProject();
	const { open } = useModal();

	return (
		<div className="flex w-full flex-col gap-2">
			<div className="flex w-full flex-row items-center justify-between px-4 pt-2">
				<div className="flex flex-1 items-center gap-2">
					<SidebarTrigger />
					<div className="flex flex-1 items-center justify-between">
						<div className="flex cursor-pointer items-center gap-2">
							<div className="flex items-center gap-2">
								{isPending ? (
									<Skeleton className="h-5 w-5 rounded-md" />
								) : (
									data && (
										<RenderIcon
											icon={data.icon}
											color={data.colorCode}
											size={20}
										/>
									)
								)}
								{isPending ? (
									<Skeleton className="h-5 w-32" />
								) : (
									<span className="font-semibold text-lg">{data?.name}</span>
								)}
								{data && (
									<DropdownMenu>
										<DropdownMenuTrigger
											render={
												<Button
													variant="ghost"
													size="icon-sm"
													className="gap-1 font-medium"
												>
													<EllipsisVertical />
												</Button>
											}
										/>
										<DropdownMenuContent
											align="end"
											side="inline-end"
											className="w-[200px]"
										>
											<div className="flex flex-col gap-2 p-2">
												<div className="flex items-center justify-between px-2 py-1">
													<span className="font-medium text-muted-foreground text-xs">
														Status
													</span>
													<StatusSelector
														onChange={(statusId) => {
															updateProject.mutate({
																projectPublicId: data.publicId,
																statusId,
															});
														}}
														statuses={data.statuses}
														project={data}
														className="h-7 w-fit border-none bg-accent/50"
														showLabel={true}
													/>
												</div>
												<div className="flex items-center justify-between px-2 py-1">
													<span className="font-medium text-muted-foreground text-xs">
														Priority
													</span>
													<PrioritySelector
														value={data.priority}
														className="h-7 w-fit border-none bg-accent/50"
														onChange={(priority) => {
															updateProject.mutate({
																projectPublicId: data.publicId,
																priority,
															});
														}}
														project={data}
														showLabel={true}
													/>
												</div>
											</div>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
												onClick={() => {
													open({
														type: "DELETE_PROJECT",
														data: {
															project: data,
														},
													});
												}}
											>
												<Trash className="mr-2 h-4 w-4" />
												Delete Project
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
			<div className="flex w-full flex-row items-center justify-between border-b px-2">
				<TabsListContent id={id} slug={slug} />
			</div>
		</div>
	);
}

function TabsListContent({ id, slug }: { id: string; slug: string }) {
	const navigate = useNavigate();
	const tabs = [
		{ name: "Overview", to: "/$slug/projects/$id/overview" },
		{ name: "Tasks", to: "/$slug/projects/$id/tasks" },
	];

	const activeTab =
		tabs.find((tab) =>
			location.pathname.includes(
				tab.to.replace("/$slug", `/${slug}`).replace("/$id", `/${id}`),
			),
		) || tabs[0];

	return (
		<Tabs
			className="mr-4"
			value={activeTab.to}
			onValueChange={(val) => {
				navigate({ to: val });
			}}
		>
			<TabsList className="border-none bg-transparent" variant={"line"}>
				{tabs.map((tab) => (
					<TabsTrigger
						key={tab.to}
						value={tab.to}
						className="data-[state=active]:bg-muted/50 data-[state=active]:shadow-none"
					>
						{tab.name}
					</TabsTrigger>
				))}
			</TabsList>
		</Tabs>
	);
}

function RouteComponent() {
	const { id, slug } = Route.useParams();
	const { data, isPending } = useQuery(
		trpc.project.getOverview.queryOptions({ publicId: id }),
	);

	return (
		<div className="flex-1 transition-opacity duration-300">
			<TeleportHeader>
				<Header data={data} isPending={isPending} id={id} slug={slug} />
			</TeleportHeader>
			<div className="flex flex-1 flex-col">
				{!data && !isPending ? (
					<div className="flex flex-1 items-center justify-center p-8 text-muted-foreground">
						Project not found
					</div>
				) : (
					<Outlet />
				)}
			</div>
		</div>
	);
}
