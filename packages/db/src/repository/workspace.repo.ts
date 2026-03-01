import { eq } from "drizzle-orm";
import type { DB } from "..";
import { organization } from "../schema";

export const workspaceRepo = {
	getWorkspaceConifg: async (db: DB, args: { workspacePublicId: string }) => {
		return await db.query.organization.findFirst({
			where: eq(organization.id, args.workspacePublicId),
			columns: {
				id: true,
			},
			with: {
				members: {
					columns: {
						id: true,
						role: true,
					},
					with: {
						user: {
							columns: {
								id: true,
								name: true,
								email: true,
								image: true,
							},
						},
					},
				},
				labels: {
					columns: {
						id: true,
						name: true,
						colorCode: true,
					},
				},
				projectStatuses: {
					columns: {
						id: true,
						name: true,
						colorCode: true,
						type: true,
						position: true,
					},
				},
			},
		});
	},
};
