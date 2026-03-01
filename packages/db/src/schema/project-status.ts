import {
	bigint,
	index,
	pgEnum,
	pgTable,
	text,
	uuid,
	varchar,
} from "drizzle-orm/pg-core";
import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { organization, user } from "./auth";
import { timestamps } from "./timestamp";

export const projectStatusesTypes = [
	"backlog",
	"planned",
	"in_progress",
	"completed",
	"canceled",
] as const;
export type ProjectStatusType = (typeof projectStatusesTypes)[number];
export const projectStatusTypeEnum = pgEnum(
	"project_status_type",
	projectStatusesTypes,
);

export const projectStatuses = pgTable(
	"project_statuses",
	{
		id: bigint("id", { mode: "bigint" })
			.primaryKey()
			.generatedAlwaysAsIdentity(),
		createdBy: text("created_by")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		organizationId: text("organization_id")
			.notNull()
			.references(() => organization.id, { onDelete: "cascade" }),

		deletedBy: text("deleted_by").references(() => user.id, {
			onDelete: "set null",
		}),
		name: varchar("name", { length: 255 }).notNull(),
		description: text("description"),
		colorCode: varchar("color_code", { length: 255 }).notNull(),
		type: projectStatusTypeEnum("type").notNull().default("backlog"),
		position: text("position").notNull(),
		...timestamps,
	},
	(table) => [
		index("project_statuses_organization_idx").on(table.organizationId),
	],
);

export const projectStatusesInsertSchema = createInsertSchema(projectStatuses);
export const projectStatusesUpdateSchema = createUpdateSchema(projectStatuses);
export const projectStatusesSelectSchema = createSelectSchema(projectStatuses);
