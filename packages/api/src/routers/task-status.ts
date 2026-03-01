import { db } from "@pragati/db";
import { taskStatuses } from "@pragati/db/schema/task-status";
import { generateKey } from "@pragati/shared/utill/generate-position";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { router, workspaceProcedure } from "..";
import { taskStatusCreateSchema, taskStatusUpdateSchema } from "../lib/zod";

export const taskStatusRouter = router({
	getAll: workspaceProcedure
		.input(z.object({ projectPublicId: z.string() }))
		.query(async ({ ctx, input }) => {
			const project = await db.query.projects.findFirst({
				where: (p, { eq, and }) =>
					and(
						eq(p.publicId, input.projectPublicId),
						eq(p.organizationId, ctx.organizationId),
					),
				columns: { id: true },
			});
			if (!project) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}

			return db.query.taskStatuses.findMany({
				where: and(
					eq(taskStatuses.projectId, project.id),
					isNull(taskStatuses.deletedBy),
				),
				orderBy: desc(taskStatuses.position),
			});
		}),

	create: workspaceProcedure
		.input(taskStatusCreateSchema)
		.mutation(async ({ ctx, input }) => {
			const lastStatus = await db
				.select({ position: taskStatuses.position })
				.from(taskStatuses)
				.where(eq(taskStatuses.projectId, input.projectId))
				.orderBy(desc(taskStatuses.position))
				.limit(1);

			const position = generateKey(lastStatus[0]?.position ?? null, null);

			const [result] = await db
				.insert(taskStatuses)
				.values({
					...input,
					createdBy: ctx.session.user.id,
					position,
				})
				.returning();

			return result;
		}),

	update: workspaceProcedure
		.input(z.object({ id: z.bigint(), data: taskStatusUpdateSchema }))
		.mutation(async ({ input }) => {
			const [result] = await db
				.update(taskStatuses)
				.set({
					...input.data,
					updatedAt: new Date(),
				})
				.where(eq(taskStatuses.id, input.id))
				.returning();

			if (!result) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Status not found" });
			}

			return result;
		}),

	delete: workspaceProcedure
		.input(z.object({ id: z.bigint() }))
		.mutation(async ({ ctx, input }) => {
			const [result] = await db
				.update(taskStatuses)
				.set({
					deletedBy: ctx.session.user.id,
					updatedAt: new Date(),
				})
				.where(eq(taskStatuses.id, input.id))
				.returning();

			if (!result) {
				throw new TRPCError({ code: "NOT_FOUND", message: "Status not found" });
			}

			return { success: true };
		}),
});
