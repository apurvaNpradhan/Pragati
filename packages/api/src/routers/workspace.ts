import { db } from "@pragati/db";
import { workspaceRepo } from "@pragati/db/repository/workspace.repo";
import { router, workspaceProcedure } from "..";

export const workspaceRouter = router({
	getWorkspaceConfig: workspaceProcedure.query(async ({ ctx }) => {
		const config = await workspaceRepo.getWorkspaceConifg(db, {
			workspacePublicId: ctx.organizationId,
		});
		return config;
	}),
});
