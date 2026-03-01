import { and, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { z } from "zod";
import type { DB } from "..";
import {
	labels,
	type labelsInsertSchema,
	type labelsUpdateSchema,
	projectLabelMappings,
} from "../schema/label";

export const labelRepo = {
	getAll: async (
		db: DB,
		args: {
			organizationId: string;
			contentType?: "project" | "task";
		},
	) => {
		return db.query.labels.findMany({
			where: and(
				eq(labels.organizationId, args.organizationId),
				args.contentType ? eq(labels.contentType, args.contentType) : undefined,
				isNull(labels.deletedBy),
			),
		});
	},

	create: async (
		db: DB,
		args: {
			input: z.infer<typeof labelsInsertSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.insert(labels)
			.values({
				...input,
			})
			.returning();
		return result;
	},

	update: async (
		db: DB,
		args: {
			id: bigint;
			input: z.infer<typeof labelsUpdateSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.update(labels)
			.set({
				...input,
				updatedAt: new Date(),
			})
			.where(eq(labels.id, args.id))
			.returning();
		return result;
	},

	delete: async (
		db: DB,
		args: {
			id: bigint;
			deletedBy: string;
		},
	) => {
		const [result] = await db
			.update(labels)
			.set({
				deletedBy: args.deletedBy,
				updatedAt: new Date(),
			})
			.where(eq(labels.id, args.id))
			.returning();
		return result;
	},
	setProjectLabels: async (
		db: DB,
		args: {
			projectId: bigint;
			labelIds: bigint[];
		},
	) => {
		await db
			.delete(projectLabelMappings)
			.where(eq(projectLabelMappings.projectId, args.projectId));

		if (args.labelIds.length > 0) {
			await db.insert(projectLabelMappings).values(
				args.labelIds.map((labelId) => ({
					projectId: args.projectId,
					labelId,
				})),
			);
		}
	},

	assignToProject: async (
		db: DB,
		args: {
			projectId: bigint;
			labelId: bigint;
		},
	) => {
		const [result] = await db
			.insert(projectLabelMappings)
			.values({
				projectId: args.projectId,
				labelId: args.labelId,
			})
			.returning();
		return result;
	},

	removeFromProject: async (
		db: DB,
		args: {
			projectId: bigint;
			labelId: bigint;
		},
	) => {
		const [result] = await db
			.delete(projectLabelMappings)
			.where(
				and(
					eq(projectLabelMappings.projectId, args.projectId),
					eq(projectLabelMappings.labelId, args.labelId),
				),
			)
			.returning();
		return result;
	},
};
