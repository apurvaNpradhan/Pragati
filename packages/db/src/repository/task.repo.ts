import { and, desc, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { z } from "zod";
import type { DB } from "..";
import { projects } from "../schema/project";
import {
	tasks,
	type tasksInsertSchema,
	type tasksUpdateSchema,
} from "../schema/task";

export const taskRepo = {
	getAll: async (
		db: DB,
		args: {
			projectId: bigint;
			organizationId: string;
		},
	) => {
		return db.query.tasks.findMany({
			where: and(
				eq(tasks.projectId, args.projectId),
				eq(tasks.organizationId, args.organizationId),
				isNull(tasks.deletedBy),
			),
			orderBy: desc(tasks.position),
			with: {
				status: true,
				assignee: true,
			},
		});
	},

	getById: async (
		db: DB,
		args: {
			id: bigint;
		},
	) => {
		return db.query.tasks.findFirst({
			where: eq(tasks.id, args.id),
			with: {
				status: true,
				assignee: true,
				parent: true,
				children: true,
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
			.select({ id: tasks.id })
			.from(tasks)
			.where(eq(tasks.publicId, args.publicId))
			.limit(1);

		return result[0]?.id ?? null;
	},

	create: async (
		db: DB,
		args: {
			input: z.infer<typeof tasksInsertSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.insert(tasks)
			.values({
				...input,
				publicId: nanoid(),
			})
			.returning();
		return result;
	},

	update: async (
		db: DB,
		args: {
			id: bigint;
			input: z.infer<typeof tasksUpdateSchema>;
		},
	) => {
		const { input } = args;
		const [result] = await db
			.update(tasks)
			.set({
				...input,
				updatedAt: new Date(),
			})
			.where(eq(tasks.id, args.id))
			.returning();
		return result;
	},

	getLastPosition: async (
		db: DB,
		args: { projectId: bigint; organizationId: string },
	) => {
		const result = await db
			.select({ position: tasks.position })
			.from(tasks)
			.where(
				and(
					eq(tasks.projectId, args.projectId),
					eq(tasks.organizationId, args.organizationId),
				),
			)
			.orderBy(desc(tasks.position))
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
			.update(tasks)
			.set({
				deletedBy: args.deletedBy,
				updatedAt: new Date(),
			})
			.where(eq(tasks.id, args.id))
			.returning();
		return result;
	},

	getByProjectId: async (
		db: DB,
		args: {
			projectId: bigint;
			organizationId: string;
		},
	) => {
		const result = await db.query.projects.findFirst({
			where: eq(projects.id, args.projectId),
			with: {
				taskStatuses: {
					where: (s, { isNull }) => isNull(s.deletedBy),
					orderBy: (s, { asc }) => asc(s.position),
				},
				tasks: {
					where: (t, { and, eq, isNull }) =>
						and(eq(t.organizationId, args.organizationId), isNull(t.deletedBy)),
					orderBy: (t, { asc }) => asc(t.position),
					with: {
						assignee: true,
					},
				},
			},
		});
		return result;
	},
};
