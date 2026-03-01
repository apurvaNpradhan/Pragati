import { db } from "@pragati/db";
import { taskRepo } from "@pragati/db/repository/task.repo";
import { generateKey } from "@pragati/shared/utill/generate-position";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, workspaceProcedure } from "..";
import { taskCreateSchema, taskUpdateSchema } from "../lib/zod";

export const taskRouter = router({
	getAll: workspaceProcedure
		.input(z.object({ projectPublicId: z.string() }))
		.query(async ({ ctx, input }) => {
			const { organizationId } = ctx;
			const projectId = await db.query.projects.findFirst({
				where: (p, { eq, and }) =>
					and(
						eq(p.publicId, input.projectPublicId),
						eq(p.organizationId, organizationId),
					),
				columns: { id: true },
			});

			if (!projectId) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}

			return taskRepo.getAll(db, {
				projectId: projectId.id,
				organizationId,
			});
		}),

	getById: workspaceProcedure
		.input(z.object({ publicId: z.string() }))
		.query(async ({ input }) => {
			const taskId = await taskRepo.getIdByPublicId(db, {
				publicId: input.publicId,
			});
			if (!taskId) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
			}
			return taskRepo.getById(db, { id: taskId });
		}),

	create: workspaceProcedure
		.input(taskCreateSchema)
		.mutation(async ({ ctx, input }) => {
			const { organizationId, session } = ctx;
			const { projectPublicId, parentPublicId, ...rest } = input;

			return await db.transaction(async (tr) => {
				const project = await tr.query.projects.findFirst({
					where: (p, { eq, and }) =>
						and(
							eq(p.publicId, projectPublicId),
							eq(p.organizationId, organizationId),
						),
					columns: { id: true },
				});

				if (!project) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "Project not found",
					});
				}

				let parentId: bigint | null = null;
				let depth = 0;

				if (parentPublicId) {
					const parent = await taskRepo.getIdByPublicId(tr, {
						publicId: parentPublicId,
					});
					if (!parent) {
						throw new TRPCError({
							code: "NOT_FOUND",
							message: "Parent task not found",
						});
					}
					parentId = parent;
					const parentTask = await taskRepo.getById(tr, { id: parent });
					depth = (parentTask?.depth ?? 0) + 1;
				}

				const lastPosition = await taskRepo.getLastPosition(tr, {
					projectId: project.id,
					organizationId,
				});
				const position = generateKey(lastPosition, null);

				const { nanoid } = await import("nanoid");
				return taskRepo.create(tr, {
					input: {
						...rest,
						projectId: project.id,
						publicId: nanoid(),
						parentId,
						depth,
						position,
						organizationId,
						createdBy: session.user.id,
					},
				});
			});
		}),

	update: workspaceProcedure
		.input(z.object({ publicId: z.string(), data: taskUpdateSchema }))
		.mutation(async ({ input }) => {
			const taskId = await taskRepo.getIdByPublicId(db, {
				publicId: input.publicId,
			});
			if (!taskId) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
			}

			const { parentPublicId, ...rest } = input.data;
			let parentId: bigint | undefined;
			let depth: number | undefined;

			if (parentPublicId !== undefined) {
				if (parentPublicId === null) {
					parentId = null as any;
					depth = 0;
				} else {
					const parent = await taskRepo.getIdByPublicId(db, {
						publicId: parentPublicId,
					});
					if (!parent) {
						throw new TRPCError({
							code: "NOT_FOUND",
							message: "Parent task not found",
						});
					}
					parentId = parent;
					const parentTask = await taskRepo.getById(db, { id: parent });
					depth = (parentTask?.depth ?? 0) + 1;
				}
			}

			return taskRepo.update(db, {
				id: taskId,
				input: {
					...rest,
					...(parentId !== undefined ? { parentId, depth } : {}),
				},
			});
		}),

	delete: workspaceProcedure
		.input(z.object({ publicId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const taskId = await taskRepo.getIdByPublicId(db, {
				publicId: input.publicId,
			});
			if (!taskId) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });
			}

			return taskRepo.delete(db, {
				id: taskId,
				deletedBy: ctx.session.user.id,
			});
		}),
});
