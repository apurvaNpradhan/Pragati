import { db } from "@pragati/db";
import { projectStatusRepo } from "@pragati/db/repository/project-status.repo";
import { generateKey } from "@pragati/shared/utill/generate-position";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, workspaceProcedure } from "..";
import {
	projectStatusCreateSchema,
	projectStatusUpdateSchema,
} from "../lib/zod";

export const projectStatusRouter = router({
	getAll: workspaceProcedure.query(async ({ ctx }) => {
		const { organizationId } = ctx;
		const projectStatuses = await projectStatusRepo.getAll(db, {
			organizationId,
		});
		return projectStatuses;
	}),

	create: workspaceProcedure
		.input(projectStatusCreateSchema)
		.mutation(async ({ ctx, input }) => {
			const { organizationId } = ctx;
			const lastPosition = await projectStatusRepo.getLastPosition(db, {
				organizationId,
			});
			const position = generateKey(lastPosition, null);

			const projectStatus = await projectStatusRepo.create(db, {
				input: {
					...input,
					organizationId,
					position,
					createdBy: ctx.session.user.id,
				},
			});
			return projectStatus;
		}),

	update: workspaceProcedure
		.input(
			z.object({
				id: z.bigint(),
				data: projectStatusUpdateSchema,
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, data } = input;
			const projectStatus = await projectStatusRepo.update(db, {
				statusId: id,
				input: data,
			});
			if (!projectStatus) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project status not found",
				});
			}
			return projectStatus;
		}),

	delete: workspaceProcedure
		.input(z.object({ id: z.bigint() }))
		.mutation(async ({ ctx, input }) => {
			const { id } = input;
			await projectStatusRepo.softDelete(db, {
				statusId: id,
				deletedBy: ctx.session.user.id,
			});
			return { success: true };
		}),
});
