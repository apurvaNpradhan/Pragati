import { db } from "@pragati/db";
import { labelRepo } from "@pragati/db/repository/label.repo";
import { projectRepo } from "@pragati/db/repository/project.repo";
import { projectViews } from "@pragati/db/schema/project";
import { taskStatuses } from "@pragati/db/schema/task-status";
import {
	TEMPLATE_DEFAULT_VIEWS,
	TEMPLATE_STATUS_SEEDS,
} from "@pragati/shared/constants/templates";
import { generateKey } from "@pragati/shared/utill/generate-position";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, workspaceProcedure } from "..";
import { projectCreateSchema, projectUpdateSchema } from "../lib/zod";

export const projectRouter = router({
	getAll: workspaceProcedure.query(async ({ ctx }) => {
		const { organizationId } = ctx;
		const projects = await projectRepo.getAll(db, { organizationId });
		return projects;
	}),
	getOverview: workspaceProcedure
		.input(z.object({ publicId: z.string() }))
		.query(async ({ ctx, input }) => {
			const { publicId } = input;
			const projectId = await projectRepo.getIdByPublicId(db, { publicId });
			if (!projectId) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}
			const project = await projectRepo.getById(db, {
				id: projectId,
				userId: ctx.session.user.id,
			});
			if (!project) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}

			return project;
		}),
	getById: workspaceProcedure
		.input(z.object({ publicId: z.string() }))
		.query(async ({ ctx, input }) => {
			const { publicId } = input;
			const projectId = await projectRepo.getIdByPublicId(db, { publicId });
			if (!projectId) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}
			const project = await projectRepo.getById(db, {
				id: projectId,
				userId: ctx.session.user.id,
			});
			if (!project) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}
			return project;
		}),
	create: workspaceProcedure
		.input(projectCreateSchema)
		.mutation(async ({ ctx, input }) => {
			const { organizationId } = ctx;
			const { labelIds, parentPublicId, ...rest } = input;
			const result = await db.transaction(async (tr) => {
				let parentId: bigint | null = null;
				if (parentPublicId) {
					const parent = await projectRepo.getIdByPublicId(tr, {
						publicId: parentPublicId,
					});
					if (!parent) {
						throw new TRPCError({
							code: "NOT_FOUND",
							message: "Parent project not found",
						});
					}
					parentId = parent;
				}
				const templateStatuses = TEMPLATE_STATUS_SEEDS[input.templateSlug];
				const lastPosition = await projectRepo.getLastPosition(tr, {
					organizationId,
				});
				const position = generateKey(lastPosition, null);
				const project = await projectRepo.create(tr, {
					input: {
						...rest,
						organizationId,
						position,
						parentId,
						createdBy: ctx.session.user.id,
					},
				});
				if (project) {
					await tr
						.insert(taskStatuses)
						.values(
							templateStatuses.map((s) => ({
								...s,
								createdBy: ctx.session.user.id,
								projectId: project.id,
							})),
						)
						.returning();
					const defaultView = TEMPLATE_DEFAULT_VIEWS[input.templateSlug];
					await tr.insert(projectViews).values({
						projectId: project.id,
						userId: ctx.session.user.id,
						organizationId: ctx.organizationId,
						activeView: defaultView,
						groupBy: defaultView === "board" ? "status" : null,
						sortBy: "position",
					});

					if (labelIds?.length) {
						await labelRepo.setProjectLabels(tr, {
							projectId: project.id,
							labelIds: labelIds,
						});
					}
				}
				return {
					publicId: project?.publicId,
					id: project?.id,
				};
			});
			return result;
		}),
	update: workspaceProcedure
		.input(
			z.object({
				publicId: z.string(),
				data: projectUpdateSchema,
			}),
		)
		.mutation(async ({ input }) => {
			const { publicId, data } = input;
			const { labelIds, parentPublicId, ...rest } = data;

			const result = await db.transaction(async (tr) => {
				const projectId = await projectRepo.getIdByPublicId(tr, { publicId });
				if (!projectId) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "Project not found",
					});
				}

				let parentId: bigint | undefined;
				if (parentPublicId) {
					const parent = await projectRepo.getIdByPublicId(tr, {
						publicId: parentPublicId,
					});
					if (!parent) {
						throw new TRPCError({
							code: "NOT_FOUND",
							message: "Parent project not found",
						});
					}
					parentId = parent;
				}

				const project = await projectRepo.update(tr, {
					id: projectId,
					input: {
						...rest,
						parentId,
					},
				});

				if (labelIds !== undefined) {
					await labelRepo.setProjectLabels(tr, {
						projectId,
						labelIds: labelIds,
					});
				}

				return {
					publicId: project?.publicId,
					id: project?.id,
				};
			});
			return result;
		}),
	delete: workspaceProcedure
		.input(z.object({ publicId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const { publicId } = input;
			const projectId = await projectRepo.getIdByPublicId(db, { publicId });
			if (!projectId) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Project not found",
				});
			}

			await projectRepo.delete(db, {
				id: projectId,
				deletedBy: ctx.session.user.id,
			});

			return { success: true };
		}),
});
