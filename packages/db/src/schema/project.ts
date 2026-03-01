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
import z from "zod";
import type { SerializedEditorState } from "../types";
import { organization, user } from "./auth";
import { projectStatuses } from "./project-status";
import { timestamps } from "./timestamp";

export const projects = pgTable(
	"project",
	{
		id: bigint("id", { mode: "bigint" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		publicId: text("public_id").notNull().unique(),
		name: varchar("name", { length: 255 }).notNull(),
		description: jsonb("description").$type<SerializedEditorState>(),
		summary: varchar("summary", { length: 255 }),
		priority: integer("priority").default(0).notNull(),
		statusId: bigint("status_id", { mode: "bigint" }).references(
			() => projectStatuses.id,
		),
		templateSlug: varchar("template_slug", { length: 50 })
			.notNull()
			.default("general")
			.references(() => projectTemplates.slug),
		startDate: timestamp("start_date", {
			mode: "date",
			precision: 3,
			withTimezone: true,
		}),
		targetDate: timestamp("target_date", {
			mode: "date",
			precision: 3,
			withTimezone: true,
		}),
		position: varchar("position", { length: 32 }).notNull(),
		colorCode: varchar("color_code", { length: 255 }).notNull(),
		parentId: bigint("parent_id", { mode: "bigint" }).references(
			(): AnyPgColumn => projects.id,
		),
		icon: varchar("icon", { length: 255 }).notNull(),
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
		index("project_organizationId_idx").on(table.organizationId),
		index("project_createdBy_idx").on(table.createdBy),
		index("project_parentId_idx").on(table.parentId),
	],
);

export const projectsInsertSchema = createInsertSchema(projects, {
	name: z
		.string()
		.min(1, { message: "Project name is required" })
		.max(255, { message: "Project name is too long" }),
}).omit({
	publicId: true,
});
export const projectsUpdateSchema = createUpdateSchema(projects);
export const projectsSelectSchema = createSelectSchema(projects);

export const projectTemplates = pgTable("project_template", {
	id: bigint("id", { mode: "bigint" }).primaryKey().generatedAlwaysAsIdentity(),
	slug: varchar("slug", { length: 50 }).notNull().unique(),
	name: varchar("name", { length: 100 }).notNull(),
	defaultView: varchar("default_view", { length: 20 }).notNull(),
	icon: varchar("icon", { length: 100 }).notNull(),
});

export const projectViews = pgTable(
	"project_view",
	{
		id: bigint("id", { mode: "bigint" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		projectId: bigint("project_id", { mode: "bigint" })
			.notNull()
			.references(() => projects.id, { onDelete: "cascade" }),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		organizationId: text("organization_id")
			.notNull()
			.references(() => organization.id, { onDelete: "cascade" }),
		activeView: varchar("active_view", { length: 20 })
			.notNull()
			.default("list"),
		filters: jsonb("filters")
			.$type<{
				priority?: number[];
				assigneeIds?: string[];
				labelIds?: string[];
				dueDateRange?: { from: string; to: string };
			}>()
			.default({}),
		groupBy: varchar("group_by", { length: 50 }),
		sortBy: varchar("sort_by", { length: 50 }),
		sortDir: varchar("sort_dir", { length: 5 }).default("asc"),
		...timestamps,
	},
	(table) => [
		index("project_view_projectId_userId_idx").on(
			table.projectId,
			table.userId,
		),
		index("project_view_organizationId_idx").on(table.organizationId),
	],
);
