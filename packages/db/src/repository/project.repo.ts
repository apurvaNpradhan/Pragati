import { and, desc, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { z } from "zod";
import type { DB } from "..";
import {
	projects,
	type projectsInsertSchema,
	type projectsUpdateSchema,
} from "../schema/project";

export const projectRepo = {
	getAll: async (
		db: DB,
		args: {
			organizationId: string;
		},
	) => {
		return db.query.projects.findMany({
			where: and(
				eq(projects.organizationId, args.organizationId),
				isNull(projects.deletedBy),
			),
			orderBy: desc(projects.position),
			with: {
				taskStatuses: true,
				projectStatus: true,
				projectLabelMappings: {
					with: {
						label: true,
					},
				},
			},
		});
	},

	getById: async (
		db: DB,
		args: {
			id: bigint;
			userId?: string;
		},
	) => {
		const { id, userId } = args;
		return db.query.projects.findFirst({
			where: eq(projects.id, id),
			with: {
				projectStatus: true,
				taskStatuses: {
					where: (s, { isNull }) => isNull(s.deletedBy),
					orderBy: (s, { asc }) => asc(s.position),
				},
				projectLabelMappings: {
					with: {
						label: true,
					},
				},
				projectViews: userId
					? {
							where: (v, { eq }) => eq(v.userId, userId),
							limit: 1,
						}
					: undefined,
			},
		});
	},

	getIdByPublicId: async (
		db: DB,
		args: {
			publicId: string;
		},
	) => {
		const result = await db
			.select({ id: projects.id })
			.from(projects)
			.where(eq(projects.publicId, args.publicId))
			.limit(1);

		return result[0]?.id ?? null;
	},

	create: async (
		db: DB,
		args: {
			input: z.infer<typeof projectsInsertSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.insert(projects)
			.values({
				...input,
				publicId: nanoid(),
			})
			.returning({
				id: projects.id,
				publicId: projects.publicId,
				name: projects.name,
			});
		return result;
	},

	update: async (
		db: DB,
		args: {
			id: bigint;
			input: z.infer<typeof projectsUpdateSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.update(projects)
			.set({
				...input,
				updatedAt: new Date(),
			})
			.where(eq(projects.id, args.id))
			.returning();
		return result;
	},

	getLastPosition: async (db: DB, args: { organizationId: string }) => {
		const result = await db
			.select({ position: projects.position })
			.from(projects)
			.where(eq(projects.organizationId, args.organizationId))
			.orderBy(desc(projects.position))
			.limit(1);

		return result[0]?.position ?? null;
	},

	delete: async (
		db: DB,
		args: {
			id: bigint;
			deletedBy: string;
		},
	) => {
		const [result] = await db
			.update(projects)
			.set({
				deletedBy: args.deletedBy,
				updatedAt: new Date(),
			})
			.where(eq(projects.id, args.id))
			.returning();
		return result;
	},
};
