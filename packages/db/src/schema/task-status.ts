import {
	bigint,
	index,
	pgEnum,
	pgTable,
	text,
	varchar,
} from "drizzle-orm/pg-core";
import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { organization, user } from "./auth";
import { projects } from "./project";
import { timestamps } from "./timestamp";

export const taskStatusesTypes = [
	"backlog",
	"planned",
	"in_progress",
	"completed",
	"canceled",
] as const;
export type TaskStatusType = (typeof taskStatusesTypes)[number];
export const taskStatusTypeEnum = pgEnum("task_status_type", taskStatusesTypes);

export const taskStatuses = pgTable(
	"task_statuses",
	{
		id: bigint("id", { mode: "bigint" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		createdBy: text("created_by")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		projectId: bigint("project_id", { mode: "bigint" })
			.notNull()
			.references(() => projects.id, { onDelete: "cascade" }),

		deletedBy: text("deleted_by").references(() => user.id, {
			onDelete: "set null",
		}),
		name: varchar("name", { length: 255 }).notNull(),
		description: text("description"),
		colorCode: varchar("color_code", { length: 255 }).notNull(),
		type: taskStatusTypeEnum("type").notNull().default("backlog"),
		position: text("position").notNull(),
		...timestamps,
	},
	(table) => [index("task_statuses_project_idx").on(table.projectId)],
);

export const taskStatusesInsertSchema = createInsertSchema(taskStatuses);
export const taskStatusesUpdateSchema = createUpdateSchema(taskStatuses);
export const taskStatusesSelectSchema = createSelectSchema(taskStatuses);
