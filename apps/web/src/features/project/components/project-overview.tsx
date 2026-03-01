import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, CircleDashed, Flag, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { useDebouncedCallback } from "use-debounce";
import { DateSelector } from "@/components/common/selector/date-selector";
import { IconAndColorSelector } from "@/components/common/selector/icon-and-color-selector";
import { LabelSelector } from "@/components/common/selector/label-selector";
import { PrioritySelector } from "@/features/project/components/priority-selector";
import { StatusSelector } from "@/features/project/components/status-selector";
import { useUpdateProject } from "@/features/project/hooks/use-projects";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";

interface ProjectOverviewProps {
	publicId: string;
}

export function ProjectOverview({ publicId }: ProjectOverviewProps) {
	const queryClient = useQueryClient();
	const { data, isLoading } = useQuery(
		trpc.project.getOverview.queryOptions({ publicId }),
	);

	const { data: labels = [] } = useQuery(
		trpc.label.getAll.queryOptions({ contentType: "project" }),
	);

	const updateProject = useUpdateProject();

	const createLabel = useMutation(
		trpc.label.create.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries(trpc.label.getAll.queryFilter());
			},
		}),
	);

	const [name, setName] = useState("");
	const [summary, setSummary] = useState("");
	const [color, setColor] = useState("");

	useEffect(() => {
		if (data) {
			setName(data.name ?? "");
			setSummary(data.summary ?? "");
			setColor(data.colorCode ?? "");
		}
	}, [data]);

	const debouncedUpdateName = useDebouncedCallback((value: string) => {
		if (value === data?.name) return;
		updateProject.mutate({
			projectPublicId: publicId,
			name: value,
		});
	}, 600);

	const debouncedUpdateSummary = useDebouncedCallback((value: string) => {
		if (value === data?.summary) return;
		updateProject.mutate({
			projectPublicId: publicId,
			summary: value,
		});
	}, 600);

	if (isLoading) return <div className="p-8">Loading...</div>;
	if (!data)
		return <div className="p-8 text-muted-foreground">Project not found</div>;

	const properties = [
		{
			label: "Status",
			icon: CircleDashed,
			content: (
				<StatusSelector
					project={data}
					statuses={data.statuses}
					onChange={(statusId) => {
						updateProject.mutate({
							projectPublicId: publicId,
							statusId,
						});
					}}
					showLabel={true}
					className="h-8 justify-start px-2 font-normal hover:bg-transparent"
				/>
			),
		},
		{
			label: "Priority",
			icon: Flag,
			content: (
				<PrioritySelector
					value={data.priority}
					project={data}
					onChange={(priority) =>
						updateProject.mutate({
							projectPublicId: publicId,
							priority,
						})
					}
					showLabel={true}
					className="h-8 justify-start px-2 font-normal hover:bg-transparent"
				/>
			),
		},
		{
			label: "Start Date",
			icon: Calendar,
			content: (
				<DateSelector
					date={data.startDate ? new Date(data.startDate) : undefined}
					setDate={(date) =>
						updateProject.mutate({
							projectPublicId: publicId,
							startDate: date,
						})
					}
					className="h-8 justify-start px-2 font-normal hover:bg-transparent"
				/>
			),
		},
		{
			label: "Target Date",
			icon: Calendar,
			content: (
				<DateSelector
					date={data.targetDate ? new Date(data.targetDate) : undefined}
					setDate={(date) =>
						updateProject.mutate({
							projectPublicId: publicId,
							targetDate: date,
						})
					}
					className="h-8 justify-start px-2 font-normal hover:bg-transparent"
				/>
			),
		},
		{
			label: "Labels",
			icon: Tag,
			content: (
				<LabelSelector
					labels={labels}
					value={data.projectLabelMappings?.map((m) => m.labelId) ?? []}
					variant="inline"
					onChange={(labelIds) => {
						updateProject.mutate({
							projectPublicId: publicId,
							labelIds,
						});
					}}
					onCreateLabel={(name, colorCode) => {
						createLabel.mutate({
							name,
							colorCode,
							contentType: "project",
						});
					}}
					className="h-8 min-h-8"
				/>
			),
		},
	];

	return (
		<div className="flex flex-col p-8">
			<div className="flex flex-col gap-4">
				<IconAndColorSelector
					icon={data.icon}
					color={color}
					variant="soft"
					iconSize={40}
					onIconChange={(icon) =>
						updateProject.mutate({
							projectPublicId: publicId,
							icon,
						})
					}
					onColorChange={(newColor) => {
						setColor(newColor);
						updateProject.mutate({
							projectPublicId: publicId,
							colorCode: newColor,
						});
					}}
				/>
				<TextareaAutosize
					value={name}
					onChange={(e) => {
						setName(e.target.value);
						debouncedUpdateName(e.target.value);
					}}
					placeholder="Project Name"
					className="w-full resize-none bg-transparent px-0 font-bold text-4xl text-foreground outline-none placeholder:text-muted-foreground/30"
				/>
				<TextareaAutosize
					value={summary}
					onChange={(e) => {
						setSummary(e.target.value);
						debouncedUpdateSummary(e.target.value);
					}}
					placeholder="Add a summary..."
					className="w-full resize-none bg-transparent px-0 text-foreground/80 text-lg outline-none placeholder:text-muted-foreground/30"
				/>
			</div>

			<div className="flex flex-col gap-1 py-4">
				{properties.map((prop) => (
					<div
						key={prop.label}
						className="group flex flex-row items-center gap-4 rounded-md px-2 py-1 transition-colors hover:bg-muted/30"
					>
						<div className="flex w-32 items-center gap-2.5 text-muted-foreground text-sm">
							<prop.icon size={16} strokeWidth={2.5} />
							<span>{prop.label}</span>
						</div>
						<div className="flex-1">{prop.content}</div>
					</div>
				))}
			</div>
		</div>
	);
}
