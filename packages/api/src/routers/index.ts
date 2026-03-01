import { protectedProcedure, publicProcedure, router } from "../index";
import { labelRouter } from "./label";
import { projectRouter } from "./project";
import { projectStatusRouter } from "./project-status";
import { taskRouter } from "./task";
import { taskStatusRouter } from "./task-status";
import { uploadRouter } from "./upload";
import { workspaceRouter } from "./workspace";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),
	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),
	workspace: workspaceRouter,
	upload: uploadRouter,
	projectStatus: projectStatusRouter,
	project: projectRouter,
	label: labelRouter,
	task: taskRouter,
	taskStatus: taskStatusRouter,
});
export type AppRouter = typeof appRouter;
