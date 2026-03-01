import * as label from "@pragati/db/schema/label";
import * as project from "@pragati/db/schema/project";
import * as projectStatus from "@pragati/db/schema/project-status";
import z from "zod";

export const projectSchema = project.projectsSelectSchema;
export const projectCreateSchema = project.projectsInsertSchema
	.pick({
		name: true,
		summary: true,
		description: true,
		colorCode: true,
		icon: true,
		priority: true,
		startDate: true,
		targetDate: true,
	})
	.extend({
		statusId: z.bigint(),
		parentPublicId: z.string().optional(),
		templateSlug: z.enum(["software", "general"]),
		labelIds: z.array(z.bigint()).optional(),
	});
export const projectUpdateSchema = project.projectsUpdateSchema
	.pick({
		name: true,
		summary: true,
		description: true,
		colorCode: true,
		icon: true,
		priority: true,
		startDate: true,
		targetDate: true,
	})
	.extend({
		statusId: z.bigint().optional(),
		parentPublicId: z.string().optional(),
		labelIds: z.array(z.bigint()).optional(),
	});

export type ProjectSelectSchema = z.infer<typeof projectSchema>;
export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;

// Label Schemas
export const labelSchema = label.labelsSelectSchema;
export const labelCreateSchema = label.labelsInsertSchema.pick({
	name: true,
	colorCode: true,
	contentType: true,
});
export const labelUpdateSchema = label.labelsUpdateSchema.pick({
	name: true,
	colorCode: true,
});

// Project Status Schemas
export const projectStatusSchema = projectStatus.projectStatusesSelectSchema;
export const projectStatusCreateSchema =
	projectStatus.projectStatusesInsertSchema.pick({
		name: true,
		description: true,
		colorCode: true,
		type: true,
	});

export const projectStatusUpdateSchema =
	projectStatus.projectStatusesUpdateSchema.pick({
		name: true,
		description: true,
		colorCode: true,
		type: true,
		position: true,
	});

// Task Status Schemas
import * as taskStatus from "@pragati/db/schema/task-status";
export const taskStatusSchema = taskStatus.taskStatusesSelectSchema;
export const taskStatusCreateSchema = taskStatus.taskStatusesInsertSchema.pick({
	name: true,
	description: true,
	colorCode: true,
	type: true,
	projectId: z.bigint().optional(),
	projectPublicId: z.string().optional(),
});
export const taskStatusUpdateSchema = taskStatus.taskStatusesUpdateSchema.pick({
	name: true,
	description: true,
	colorCode: true,
	type: true,
	position: true,
});

// Task Schemas
import * as task from "@pragati/db/schema/task";
export const taskSchema = task.tasksSelectSchema;
export const taskCreateSchema = task.tasksInsertSchema
	.pick({
		title: true,
		description: true,
		priority: true,
		dueDate: true,
		startDate: true,
		labelIds: true,
		assigneeId: true,
	})
	.extend({
		projectPublicId: z.string(),
		statusId: z.bigint(),
		parentPublicId: z.string().optional(),
	});

export const taskUpdateSchema = task.tasksUpdateSchema
	.pick({
		title: true,
		description: true,
		priority: true,
		dueDate: true,
		startDate: true,
		labelIds: true,
		assigneeId: true,
		statusId: true,
	})
	.extend({
		parentPublicId: z.string().optional(),
	});
