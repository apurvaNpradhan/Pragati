import { useLoaderData, useNavigate } from "@tanstack/react-router";
import {
	Filter,
	MoreHorizontal,
	Pencil,
	Plus,
	Search,
	Trash,
} from "lucide-react";
import { useMemo, useState } from "react";
import { RenderIcon } from "@/components/common/selector/icon-and-color-selector";
import { Button } from "@/components/ui/button";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { useModal } from "@/stores/modal-store";
import type { RouterOutputs } from "../hooks/use-projects";
import {
	useProjectStatuses,
	useProjects,
	useUpdateProject,
} from "../hooks/use-projects";
import { priorities } from "./priority-selector";

type Project = RouterOutputs["project"]["getAll"][number];
type Status = RouterOutputs["projectStatus"]["getAll"][number];

export type GroupBy = "none" | "status" | "priority";
export type SortBy = "default" | "name" | "createdAt" | "priority";

export function ViewSettingsSelector({
	groupBy,
	onGroupByChange,
	sortBy,
	onSortByChange,
}: {
	groupBy: GroupBy;
	onGroupByChange: (v: GroupBy) => void;
	sortBy: SortBy;
	onSortByChange: (v: SortBy) => void;
}) {
	const groupingOptions = [
		{ id: "none", label: "No Grouping" },
		{ id: "status", label: "Status" },
		{ id: "priority", label: "Priority" },
	];

	const sortingOptions = [
		{ id: "default", label: "Default" },
		{ id: "name", label: "Name" },
		{ id: "createdAt", label: "Created At" },
		{ id: "priority", label: "Priority" },
	];

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="ghost"
						size="sm"
						className="gap-2 text-muted-foreground hover:text-foreground"
					>
						<Filter className="h-4 w-4" />
						<span>View</span>
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-48">
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>
						<Filter className="mr-2 h-4 w-4" />
						Group by
					</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuRadioGroup
							value={groupBy}
							onValueChange={(v) => onGroupByChange(v as GroupBy)}
						>
							{groupingOptions.map((item) => (
								<DropdownMenuRadioItem key={item.id} value={item.id}>
									{item.label}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuSubContent>
				</DropdownMenuSub>

				<DropdownMenuSub>
					<DropdownMenuSubTrigger>
						<MoreHorizontal className="mr-2 h-4 w-4" />
						Sort by
					</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuRadioGroup
							value={sortBy}
							onValueChange={(v) => onSortByChange(v as SortBy)}
						>
							{sortingOptions.map((item) => (
								<DropdownMenuRadioItem key={item.id} value={item.id}>
									{item.label}
								</DropdownMenuRadioItem>
							))}
						</DropdownMenuRadioGroup>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

export function ProjectList() {
	const { data: projects } = useProjects();
	const { data: statuses } = useProjectStatuses();
	const modal = useModal();
	const { workspace } = useLoaderData({
		from: "/(authenticated)/(app)/$slug",
	}) as { workspace: { slug: string } };
	const [groupBy, setGroupBy] = useState<GroupBy>("status");
	const [sortBy, setSortBy] = useState<SortBy>("default");
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");

	const filteredProjects = useMemo(() => {
		if (!projects) return [];
		let filtered = searchQuery
			? projects.filter((p) =>
					p.name.toLowerCase().includes(searchQuery.toLowerCase()),
				)
			: projects;

		filtered = [...filtered].sort((a, b) => {
			if (sortBy === "name") return a.name.localeCompare(b.name);
			if (sortBy === "priority") return (b.priority ?? 0) - (a.priority ?? 0);
			if (sortBy === "createdAt") {
				const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
				const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
				return dateB - dateA;
			}
			return 0;
		});

		return filtered;
	}, [projects, searchQuery, sortBy]);

	const groupedProjects = useMemo(() => {
		if (groupBy === "none") {
			return [
				{
					label: "All Projects",
					projects: filteredProjects,
					color: undefined,
					order: 0,
				},
			];
		}

		const groups = new Map<
			string,
			{ label: string; projects: Project[]; color?: string; order: number }
		>();

		if (groupBy === "status" && statuses) {
			for (const [index, status] of statuses.entries()) {
				groups.set(status.id.toString(), {
					label: status.name,
					projects: [],
					color: status.colorCode,
					order: index,
				});
			}
		}

		for (const project of filteredProjects) {
			let key = "other";
			let label = "Other";
			let color: string | undefined;
			let order = 999;

			if (groupBy === "status") {
				key = project.statusId.toString();
				const status: Status | undefined = statuses?.find(
					(s) => s.id.toString() === key,
				);
				label = status?.name ?? "No Status";
				color = status?.colorCode;
				order = status ? (statuses?.indexOf(status) ?? 999) : 999;
			} else if (groupBy === "priority") {
				key = (project.priority ?? 0).toString();
				label = `Priority ${key}`;
				order = 5 - (project.priority ?? 0);
			}

			const group = groups.get(key);
			if (group) {
				group.projects.push(project);
			} else {
				groups.set(key, { label, projects: [project], color, order });
			}
		}

		return Array.from(groups.values())
			.filter((g) => g.projects.length > 0 || groupBy === "status")
			.sort((a, b) => a.order - b.order);
	}, [filteredProjects, groupBy, statuses]);

	return (
		<div className="flex w-full flex-col">
			<div className="flex flex-row items-center justify-between p-2">
				<h1 className="px-2 font-bold text-2xl">Projects</h1>
				<div className="flex flex-row items-center gap-2">
					{isSearchOpen ? (
						<div className="flex items-center gap-2 rounded-md border bg-background px-2 py-1">
							<Search size={16} className="text-muted-foreground" />
							<input
								type="text"
								placeholder="Search projects..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="w-40 bg-transparent text-sm outline-none md:w-64"
							/>
							<Button
								variant="ghost"
								size="icon"
								className="h-6 w-6"
								onClick={() => {
									setIsSearchOpen(false);
									setSearchQuery("");
								}}
							>
								<Plus className="rotate-45" size={16} />
							</Button>
						</div>
					) : (
						<>
							<ViewSettingsSelector
								groupBy={groupBy}
								onGroupByChange={setGroupBy}
								sortBy={sortBy}
								onSortByChange={setSortBy}
							/>
							<Button
								variant="outline"
								size="icon"
								className="h-8 w-8"
								onClick={() => setIsSearchOpen(true)}
							>
								<Search size={16} />
							</Button>
						</>
					)}
					<Button size="sm" onClick={() => modal.open({ type: "NEW_PROJECT" })}>
						<Plus className="mr-2 h-4 w-4" />
						Add Project
					</Button>
				</div>
			</div>

			<div className="flex flex-col p-2">
				{groupedProjects.map((group) => (
					<div key={group.label} className="flex flex-col">
						{groupBy !== "none" && group.projects.length > 0 && (
							<div className="mt-4 flex items-center gap-2 px-3 py-2 first:mt-2">
								{group.color && (
									<div
										className="h-2 w-2 rounded-full"
										style={{ backgroundColor: group.color }}
									/>
								)}
								<h3 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">
									{group.label}
									<span className="ml-2 font-normal lowercase">
										{group.projects.length}
									</span>
								</h3>
							</div>
						)}
						<div className="flex flex-col">
							{group.projects.map((project) => (
								<ProjectListItem
									key={project.publicId}
									project={project}
									slug={workspace.slug}
									statuses={statuses ?? []}
								/>
							))}
						</div>
					</div>
				))}
				{groupedProjects.length === 0 && (
					<div className="flex flex-col items-center justify-center py-20 text-center">
						<p className="text-muted-foreground">No projects found.</p>
					</div>
				)}
			</div>
		</div>
	);
}

export function ProjectListItem({
	project,
	slug,
	statuses,
}: {
	project: Project;
	slug: string;
	statuses: Status[];
}) {
	const navigate = useNavigate();
	const modal = useModal();
	const updateProject = useUpdateProject();

	const handleNavigate = () => {
		navigate({
			to: "/$slug/projects/$id",
			params: {
				slug,
				id: project.publicId,
			},
		});
	};

	const menuContent = (isContext = false) => {
		const MenuItem = isContext ? ContextMenuItem : DropdownMenuItem;
		const MenuSeparator = isContext
			? ContextMenuSeparator
			: DropdownMenuSeparator;
		const MenuSub = isContext ? ContextMenuSub : DropdownMenuSub;
		const MenuSubTrigger = isContext
			? ContextMenuSubTrigger
			: DropdownMenuSubTrigger;
		const MenuSubContent = isContext
			? ContextMenuSubContent
			: DropdownMenuSubContent;
		const MenuRadioGroup = isContext
			? ContextMenuRadioGroup
			: DropdownMenuRadioGroup;
		const MenuRadioItem = isContext
			? ContextMenuRadioItem
			: DropdownMenuRadioItem;

		return (
			<>
				<MenuItem onClick={handleNavigate}>
					<Search className="mr-2 h-4 w-4" />
					View Project
				</MenuItem>
				<MenuItem
					onClick={(e) => {
						e.stopPropagation();
						modal.open({ type: "NEW_PROJECT", data: { project } });
					}}
				>
					<Pencil className="mr-2 h-4 w-4" />
					Edit Project
				</MenuItem>

				<MenuSeparator />

				<MenuSub>
					<MenuSubTrigger>
						<div
							className="mr-2 h-2 w-2 rounded-full"
							style={{
								backgroundColor:
									statuses.find((s) => s.id === project.statusId)?.colorCode ??
									"#ccc",
							}}
						/>
						Status
					</MenuSubTrigger>
					<MenuSubContent className="w-48">
						<MenuRadioGroup
							value={project.statusId.toString()}
							onValueChange={(val) => {
								updateProject.mutate({
									projectPublicId: project.publicId,
									statusId: BigInt(val),
								});
							}}
						>
							{statuses.map((status) => (
								<MenuRadioItem
									key={status.id.toString()}
									value={status.id.toString()}
								>
									<div
										className="mr-2 h-2 w-2 rounded-full"
										style={{ backgroundColor: status.colorCode }}
									/>
									{status.name}
								</MenuRadioItem>
							))}
						</MenuRadioGroup>
					</MenuSubContent>
				</MenuSub>

				<MenuSub>
					<MenuSubTrigger>
						{(() => {
							const priority = priorities.find(
								(p) => p.value === project.priority,
							);
							return (
								priority?.icon && (
									<priority.icon
										className="mr-2 h-4 w-4"
										style={{ color: priority.color }}
									/>
								)
							);
						})()}
						Priority
					</MenuSubTrigger>
					<MenuSubContent className="w-48">
						<MenuRadioGroup
							value={project.priority.toString()}
							onValueChange={(val) => {
								updateProject.mutate({
									projectPublicId: project.publicId,
									priority: Number.parseInt(val),
								});
							}}
						>
							{priorities.map((priority) => (
								<MenuRadioItem
									key={priority.value.toString()}
									value={priority.value.toString()}
								>
									{priority.icon && (
										<priority.icon
											className="mr-2 h-4 w-4"
											style={{ color: priority.color }}
										/>
									)}
									{priority.name}
								</MenuRadioItem>
							))}
						</MenuRadioGroup>
					</MenuSubContent>
				</MenuSub>

				<MenuSeparator />

				<MenuItem
					variant="destructive"
					onClick={(e) => {
						e.stopPropagation();
						modal.open({
							type: "DELETE_PROJECT",
							data: { project },
						});
					}}
				>
					<Trash className="mr-2 h-4 w-4" />
					Delete Project
				</MenuItem>
			</>
		);
	};

	return (
		<ContextMenu>
			<ContextMenuTrigger>
				<Item
					tabIndex={0}
					className="group cursor-pointer flex-nowrap gap-3 border-none p-2 transition-colors hover:bg-accent/50 data-popup-open:bg-accent/50"
					onClick={handleNavigate}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							handleNavigate();
						}
					}}
				>
					<ItemMedia>
						<div
							className="flex h-10 w-10 items-center justify-center rounded-lg"
							style={{
								backgroundColor: `${project.colorCode}20`,
							}}
						>
							<RenderIcon
								icon={project.icon || "Briefcase"}
								color={project.colorCode}
								size={20}
							/>
						</div>
					</ItemMedia>
					<ItemContent>
						<ItemTitle className="font-medium text-base">
							{project.name}
						</ItemTitle>
						<ItemDescription>{project.summary || "No summary"}</ItemDescription>
					</ItemContent>
					<ItemActions className="opacity-0 transition-opacity group-hover:opacity-100 data-popup-open:opacity-100">
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<Button
										variant="ghost"
										size="icon"
										className="h-8 w-8"
										onClick={(e) => e.stopPropagation()}
									>
										<MoreHorizontal size={16} />
									</Button>
								}
							/>
							<DropdownMenuContent align="end">
								{menuContent(false)}
							</DropdownMenuContent>
						</DropdownMenu>
					</ItemActions>
				</Item>
			</ContextMenuTrigger>
			<ContextMenuContent>{menuContent(true)}</ContextMenuContent>
		</ContextMenu>
	);
}

export function ProjectListSkeleton() {
	return (
		<div className="flex flex-col p-2">
			<div className="mb-4 flex items-center justify-between p-2">
				<div className="h-8 w-32 animate-pulse rounded bg-muted" />
				<div className="flex gap-2">
					<div className="h-8 w-16 animate-pulse rounded bg-muted" />
					<div className="h-8 w-8 animate-pulse rounded bg-muted" />
					<div className="h-8 w-24 animate-pulse rounded bg-muted" />
				</div>
			</div>
			{[1, 2, 3].map((i) => (
				<div key={i} className="mt-4 flex flex-col">
					<div className="mb-2 ml-3 h-4 w-24 animate-pulse rounded bg-muted" />
					<div className="flex flex-col">
						{[1, 2].map((j) => (
							<Item key={j} className="gap-3 border-none p-2">
								<ItemMedia>
									<div className="h-10 w-10 animate-pulse rounded-lg bg-muted" />
								</ItemMedia>
								<ItemContent>
									<div className="h-4 w-48 animate-pulse rounded bg-muted" />
									<div className="mt-2 h-3 w-32 animate-pulse rounded bg-muted" />
								</ItemContent>
							</Item>
						))}
					</div>
				</div>
			))}
		</div>
	);
}
