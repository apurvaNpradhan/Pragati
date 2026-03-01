import { DEFAULT_PROJECT_STATUSES } from "@pragati/shared/constants/project-statuses";
import { and, desc, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { z } from "zod";
import type { DB } from "..";
import {
	projectStatuses,
	type projectStatusesInsertSchema,
	type projectStatusesUpdateSchema,
} from "../schema/project-status";

export const projectStatusRepo = {
	getAll: async (
		db: DB,
		args: {
			organizationId: string;
		},
	) => {
		return db.query.projectStatuses.findMany({
			columns: {
				id: true,
				name: true,
				colorCode: true,
				position: true,
			},
			where: and(
				eq(projectStatuses.organizationId, args.organizationId),
				isNull(projectStatuses.deletedBy),
			),
			orderBy: desc(projectStatuses.position),
		});
	},
	create: async (
		db: DB,
		args: {
			input: z.infer<typeof projectStatusesInsertSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.insert(projectStatuses)
			.values({
				...input,
				publicId: nanoid(),
			})
			.returning({
				id: projectStatuses.id,
				name: projectStatuses.name,
				colorCode: projectStatuses.colorCode,
				position: projectStatuses.position,
			});
		return result;
	},
	update: async (
		db: DB,
		args: {
			input: z.infer<typeof projectStatusesUpdateSchema>;
			statusId: bigint;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.update(projectStatuses)
			.set({
				...input,
				updatedAt: new Date(),
			})
			.where(eq(projectStatuses.id, args.statusId))
			.returning({
				id: projectStatuses.id,
				name: projectStatuses.name,
				colorCode: projectStatuses.colorCode,
				position: projectStatuses.position,
			});
		return result;
	},
	createDefault: async (
		db: DB,
		args: {
			organizationId: string;
			createdBy: string;
		},
	) => {
		const { organizationId, createdBy } = args;

		const [result] = await db
			.insert(projectStatuses)
			.values(
				DEFAULT_PROJECT_STATUSES.map((status) => ({
					...status,
					organizationId,
					createdBy,
				})),
			)
			.returning({
				id: projectStatuses.id,
				name: projectStatuses.name,
				colorCode: projectStatuses.colorCode,
				position: projectStatuses.position,
			});
		return result;
	},

	getLastPosition: async (db: DB, args: { organizationId: string }) => {
		const result = await db
			.select({ position: projectStatuses.position })
			.from(projectStatuses)
			.where(eq(projectStatuses.organizationId, args.organizationId))
			.orderBy(desc(projectStatuses.position))
			.limit(1);

		return result[0]?.position ?? null;
	},

	softDelete: async (
		db: DB,
		args: {
			statusId: bigint;
			deletedBy: string;
		},
	) => {
		const { statusId, deletedBy } = args;
		const [result] = await db
			.update(projectStatuses)
			.set({
				deletedBy,
				updatedAt: new Date(),
			})
			.where(eq(projectStatuses.id, statusId))
			.returning({
				id: projectStatuses.id,
				name: projectStatuses.name,
				colorCode: projectStatuses.colorCode,
				position: projectStatuses.position,
			});
		return result;
	},
};
