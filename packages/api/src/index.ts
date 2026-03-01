import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

// Global BigInt serialization fix
// @ts-expect-error - polyfilling BigInt
BigInt.prototype.toJSON = function () {
	return this.toString();
};

import type { Context } from "./context";

export const t = initTRPC.context<Context>().create({
	transformer: superjson,
});

export const router = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
	if (!ctx.session) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "Authentication required",
			cause: "No session",
		});
	}
	return next({
		ctx: {
			...ctx,
			session: ctx.session,
		},
	});
});
export const workspaceProcedure = protectedProcedure.use(({ ctx, next }) => {
	if (!ctx.session.session.activeOrganization?.id) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "Workspace required",
			cause: "No workspace",
		});
	}
	return next({
		ctx: {
			...ctx,
			session: ctx.session,
			organizationId: ctx.session.session.activeOrganization?.id,
		},
	});
});
