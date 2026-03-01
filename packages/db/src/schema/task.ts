import {
	type AnyPgColumn,
	bigint,
	index,
	integer,
	jsonb,
	pgTable,
	text,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";
import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { SerializedEditorState } from "../types";
import { organization, user } from "./auth";
import { projects } from "./project";
import { taskStatuses } from "./task-status";
import { timestamps } from "./timestamp";

export const tasks = pgTable(
	"task",
	{
		id: bigint("id", { mode: "bigint" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		publicId: text("public_id").notNull().unique(),
		projectId: bigint("project_id", { mode: "bigint" })
			.notNull()
			.references(() => projects.id, { onDelete: "cascade" }),
		parentId: bigint("parent_id", { mode: "bigint" }).references(
			(): AnyPgColumn => tasks.id,
			{ onDelete: "cascade" },
		),
		title: varchar("title", { length: 500 }).notNull(),
		description: jsonb("description").$type<SerializedEditorState>(),
		statusId: bigint("status_id", { mode: "bigint" })
			.notNull()
			.references(() => taskStatuses.id),
		priority: integer("priority").default(0).notNull(), // 0=none 1=low 2=medium 3=high 4=urgent
		assigneeId: text("assignee_id").references(() => user.id, {
			onDelete: "set null",
		}),
		dueDate: timestamp("due_date", {
			mode: "date",
			precision: 3,
			withTimezone: true,
		}),
		startDate: timestamp("start_date", {
			mode: "date",
			precision: 3,
			withTimezone: true,
		}),
		completedAt: timestamp("completed_at", {
			mode: "date",
			precision: 3,
			withTimezone: true,
		}),
		position: varchar("position", { length: 32 }).notNull(),
		depth: integer("depth").default(0).notNull(), // 0 = root task, 1 = subtask, 2 = sub-subtask
		labelIds: jsonb("label_ids").$type<string[]>().default([]),
		createdBy: text("created_by")
			.notNull()
			.references(() => user.id),
		organizationId: text("organization_id")
			.notNull()
			.references(() => organization.id, { onDelete: "cascade" }),
		deletedBy: text("deleted_by").references(() => user.id, {
			onDelete: "set null",
		}),
		...timestamps,
	},
	(table) => [
		index("task_projectId_idx").on(table.projectId),
		index("task_parentId_idx").on(table.parentId),
		index("task_assigneeId_idx").on(table.assigneeId),
		index("task_statusId_idx").on(table.statusId),
		index("task_organizationId_idx").on(table.organizationId),
	],
);

export const tasksInsertSchema = createInsertSchema(tasks);
export const tasksUpdateSchema = createUpdateSchema(tasks);
export const tasksSelectSchema = createSelectSchema(tasks);
