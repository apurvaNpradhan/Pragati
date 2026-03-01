import { zodResolver } from "@hookform/resolvers/zod";
import { projectCreateSchema } from "@pragati/api/lib/zod";
import { TEMPLATE_STATUS_SEEDS } from "@pragati/shared/constants/templates";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Kanban, LayoutList, Loader2, Rocket } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { DateSelector } from "@/components/common/selector/date-selector";
import { IconAndColorSelector } from "@/components/common/selector/icon-and-color-selector";
import { LabelSelector } from "@/components/common/selector/label-selector";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspaceConfig } from "@/features/workspace/hooks/use-workspace";
import { cn } from "@/lib/utils";
import { useModal } from "@/stores/modal-store";
import { trpc } from "@/utils/trpc";
import { PrioritySelector } from "./priority-selector";
import { StatusSelector } from "./status-selector";

const newProjectSchema = projectCreateSchema;

type NewProjectValues = z.infer<typeof newProjectSchema>;

type Step = "details" | "templates";

const templates = [
	{
		id: "software",
		name: "Software Development",
		description: "Best for software, product, and agile teams.",
		icon: Rocket,
		defaultView: "Board",
		statuses: TEMPLATE_STATUS_SEEDS.software.map((s) => s.name),
		color: "text-blue-500",
		bgColor: "bg-blue-500/10",
	},
	{
		id: "general",
		name: "General",
		description: "Simple tracking for any type of project.",
		icon: LayoutList,
		defaultView: "List",
		statuses: TEMPLATE_STATUS_SEEDS.general.map((s) => s.name),
		color: "text-orange-500",
		bgColor: "bg-orange-500/10",
	},
] as const;

export default function NewProjectModal() {
	const { close, setDirty } = useModal();
	const queryClient = useQueryClient();
	const { data: workspace } = useWorkspaceConfig();
	const [step, setStep] = useState<Step>("details");

	const { mutateAsync: createProject, isPending } = useMutation(
		trpc.project.create.mutationOptions(),
	);

	const { mutateAsync: createLabel } = useMutation(
		trpc.label.create.mutationOptions(),
	);

	const defaultStatus =
		workspace?.projectStatuses?.find((s) => s.type === "backlog") ||
		workspace?.projectStatuses?.[0];

	const form = useForm<NewProjectValues>({
		resolver: zodResolver(newProjectSchema),
		defaultValues: {
			name: "",
			icon: "Briefcase",
			colorCode: "#B3B1AD",
			statusId: defaultStatus?.id,
			priority: 0,
			labelIds: [],
			templateSlug: "general",
		},
	});

	const handleCreateLabel = async (name: string, colorCode: string) => {
		try {
			const newLabel = await createLabel({
				name,
				colorCode,
				contentType: "project",
			});
			if (newLabel) {
				const currentLabels = form.getValues("labelIds") || [];
				form.setValue("labelIds", [...currentLabels, newLabel.id], {
					shouldDirty: true,
				});
				queryClient.invalidateQueries(
					trpc.workspace.getWorkspaceConfig.queryOptions(),
				);
			}
		} catch (_error) {
			toast.error("Failed to create label");
		}
	};

	useEffect(() => {
		if (defaultStatus && !form.getValues("statusId")) {
			form.setValue("statusId", defaultStatus.id);
		}
	}, [defaultStatus, form]);

	useEffect(() => {
		setDirty(form.formState.isDirty);
	}, [form.formState.isDirty, setDirty]);

	async function onSubmit(values: NewProjectValues) {
		try {
			await createProject(values);
			toast.success("Project created successfully");
			queryClient.invalidateQueries(trpc.project.getAll.queryOptions());
			close();
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to create project";
			toast.error(message);
		}
	}

	const handleContinue = async () => {
		const isStepOneValid = await form.trigger(["name"]);
		if (isStepOneValid) {
			setStep("templates");
		}
	};

	const currentTemplateSlug = form.watch("templateSlug");

	return (
		<div className="flex flex-col gap-6 p-1">
			<DialogHeader>
				<DialogTitle>
					{step === "details" ? "New Project" : "Choose a Template"}
				</DialogTitle>
			</DialogHeader>

			{step === "details" && (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						handleContinue();
					}}
					className="flex flex-col gap-4"
				>
					<div className="flex items-center gap-3">
						<Controller
							control={form.control}
							name="icon"
							render={({ field }) => (
								<IconAndColorSelector
									icon={field.value}
									onIconChange={field.onChange}
									color={form.watch("colorCode")}
									onColorChange={(color) => form.setValue("colorCode", color)}
									variant="soft"
								/>
							)}
						/>
						<div className="flex-1">
							<Controller
								control={form.control}
								name="name"
								render={({ field, fieldState }) => (
									<div>
										<Input
											{...field}
											placeholder="Project Name"
											className="border-none bg-transparent px-0 py-2 font-semibold shadow-none focus-visible:ring-0 md:text-xl dark:bg-transparent"
											autoFocus
										/>
										{fieldState.error && (
											<FieldError errors={[fieldState.error]} />
										)}
									</div>
								)}
							/>
						</div>
					</div>
					<Controller
						control={form.control}
						name="summary"
						render={({ field, fieldState }) => (
							<div>
								<Textarea
									{...field}
									value={field.value || ""}
									placeholder="Add summary"
									className="resize-none border-none bg-transparent shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent"
								/>
								{fieldState.error && <FieldError errors={[fieldState.error]} />}
							</div>
						)}
					/>
					<div className="flex flex-wrap items-center gap-2">
						<Controller
							control={form.control}
							name="statusId"
							render={({ field }) => (
								<StatusSelector
									selectedStatusId={field.value}
									onChange={field.onChange}
									showLabel
									variant="soft"
								/>
							)}
						/>
						<Controller
							control={form.control}
							name="priority"
							render={({ field }) => (
								<PrioritySelector
									value={field.value}
									onChange={field.onChange}
									showLabel
									variant="soft"
								/>
							)}
						/>
						<Controller
							control={form.control}
							name="labelIds"
							render={({ field }) => (
								<LabelSelector
									labels={workspace?.labels ?? []}
									value={field.value ?? []}
									onChange={field.onChange}
									onCreateLabel={(name, colorCode) =>
										handleCreateLabel(name, colorCode)
									}
								/>
							)}
						/>

						<div className="flex items-center gap-1">
							<Controller
								control={form.control}
								name="startDate"
								render={({ field: startField }) => (
									<DateSelector
										date={
											startField.value ? new Date(startField.value) : undefined
										}
										setDate={(date) => startField.onChange(date)}
										placeholder="Start"
										className="h-8 w-fit text-xs"
									/>
								)}
							/>
							<span className="text-muted-foreground">-</span>
							<Controller
								control={form.control}
								name="targetDate"
								render={({ field: endField }) => (
									<DateSelector
										date={endField.value ? new Date(endField.value) : undefined}
										setDate={(date) => endField.onChange(date)}
										placeholder="End"
										className="h-8 w-fit text-xs"
									/>
								)}
							/>
						</div>
					</div>

					<DialogFooter>
						<Button type="submit" className="mt-4 w-full">
							Continue
						</Button>
					</DialogFooter>
				</form>
			)}

			{step === "templates" && (
				<div className="flex flex-col gap-6">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{templates.map((template) => {
							const isSelected = currentTemplateSlug === template.id;
							const Icon = template.icon;

							return (
								<Card
									key={template.id}
									className={cn(
										"group relative cursor-pointer overflow-hidden border-2 p-4 transition-all hover:border-primary/50",
										isSelected
											? "border-primary bg-primary/[0.02]"
											: "border-border",
									)}
									onClick={() => form.setValue("templateSlug", template.id)}
								>
									<div className="flex flex-col gap-3">
										<div className="flex items-center justify-between">
											<div
												className={cn(
													"flex h-10 w-10 items-center justify-center rounded-xl",
													template.bgColor,
													template.color,
												)}
											>
												<Icon className="h-5 w-5" />
											</div>
											{isSelected && (
												<div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
													<Check className="h-3 w-3" />
												</div>
											)}
										</div>
										<div>
											<h3 className="font-semibold">{template.name}</h3>
											<p className="text-muted-foreground text-xs">
												{template.description}
											</p>
										</div>
										<div className="space-y-2 border-t pt-3">
											<div className="flex items-center gap-2 font-medium text-[10px] text-muted-foreground uppercase tracking-wider">
												<Kanban className="h-3 w-3" />
												Default View: {template.defaultView}
											</div>
											<div className="flex flex-wrap gap-1">
												{template.statuses.map((status) => (
													<span
														key={status}
														className="whitespace-nowrap rounded-full bg-secondary px-2 py-0.5 text-[10px]"
													>
														{status}
													</span>
												))}
											</div>
										</div>
									</div>
								</Card>
							);
						})}
					</div>

					<DialogFooter className="flex items-center justify-between gap-2 sm:justify-between sm:gap-0">
						<Button
							variant="ghost"
							onClick={() => setStep("details")}
							className="text-muted-foreground"
						>
							Back
						</Button>
						<Button
							onClick={form.handleSubmit(onSubmit)}
							disabled={isPending}
							className="min-w-32"
						>
							{isPending ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								"Create Project"
							)}
						</Button>
					</DialogFooter>
				</div>
			)}
		</div>
	);
}
