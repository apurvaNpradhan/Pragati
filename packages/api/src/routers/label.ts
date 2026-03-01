import { db } from "@pragati/db";
import { labelRepo } from "@pragati/db/repository/label.repo";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, workspaceProcedure } from "..";
import { labelCreateSchema, labelUpdateSchema } from "../lib/zod";

export const labelRouter = router({
	getAll: workspaceProcedure
		.input(
			z.object({
				contentType: z.enum(["project", "task"]).optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const { organizationId } = ctx;
			const { contentType } = input;
			const labels = await labelRepo.getAll(db, {
				organizationId,
				contentType,
			});
			return labels;
		}),

	create: workspaceProcedure
		.input(labelCreateSchema)
		.mutation(async ({ ctx, input }) => {
			const { organizationId } = ctx;
			const label = await labelRepo.create(db, {
				input: {
					...input,
					organizationId,
					createdBy: ctx.session.user.id,
				},
			});
			return label;
		}),

	update: workspaceProcedure
		.input(
			z.object({
				id: z.bigint(),
				data: labelUpdateSchema,
			}),
		)
		.mutation(async ({ input }) => {
			const { id, data } = input;
			const label = await labelRepo.update(db, {
				id,
				input: data,
			});
			if (!label) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Label not found",
				});
			}
			return label;
		}),

	delete: workspaceProcedure
		.input(z.object({ id: z.bigint() }))
		.mutation(async ({ ctx, input }) => {
			const { id } = input;
			await labelRepo.delete(db, {
				id,
				deletedBy: ctx.session.user.id,
			});
			return { success: true };
		}),
});
