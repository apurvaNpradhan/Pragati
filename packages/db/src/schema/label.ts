import {
	bigint,
	index,
	pgEnum,
	pgTable,
	primaryKey,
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

export const CONTENT_TYPES = ["project", "task"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const contentTypeEnum = pgEnum("content_type", CONTENT_TYPES);

export const labels = pgTable("label", {
	id: bigint("id", { mode: "bigint" }).primaryKey().generatedAlwaysAsIdentity(),
	organizationId: text("organization_id")
		.notNull()
		.references(() => organization.id, { onDelete: "cascade" }),
	contentType: contentTypeEnum("content_type").notNull(),
	name: varchar("name", { length: 255 }).notNull(),
	colorCode: varchar("color_code", { length: 255 }).notNull(),
	createdBy: text("created_by")
		.notNull()
		.references(() => user.id),
	deletedBy: text("deleted_by").references(() => user.id, {
		onDelete: "set null",
	}),
	...timestamps,
});

export const projectLabelMappings = pgTable(
	"project_label_mappings",
	{
		projectId: bigint("project_id", { mode: "bigint" })
			.notNull()
			.references(() => projects.id, { onDelete: "cascade" }),
		labelId: bigint("label_id", { mode: "bigint" })
			.notNull()
			.references(() => labels.id, { onDelete: "cascade" }),
	},
	(t) => ({
		pk: primaryKey({ columns: [t.projectId, t.labelId] }),
		projectIdx: index("project_label_mappings_projectId_idx").on(t.projectId),
		labelIdx: index("project_label_mappings_labelId_idx").on(t.labelId),
	}),
);

export const labelsInsertSchema = createInsertSchema(labels);
export const labelsUpdateSchema = createUpdateSchema(labels);
export const labelsSelectSchema = createSelectSchema(labels);
