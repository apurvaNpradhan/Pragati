import type { auth } from "@pragati/auth";
import { env } from "@pragati/env/web";
import { queryOptions } from "@tanstack/react-query";
import {
	customSessionClient,
	inferAdditionalFields,
	organizationClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	baseURL: env.VITE_SERVER_URL,
	plugins: [
		customSessionClient<typeof auth>(),
		organizationClient(),
		inferAdditionalFields<typeof auth>(),
	],
});

export const sessionQueryOptions = queryOptions({
	queryKey: ["session"],
	queryFn: async () => {
		const { data } = await authClient.getSession();
		return data;
	},
	staleTime: 24 * 60 * 60 * 1000,
});
export const workspacesQueryOptions = {
	queryKey: ["workspaces"],
	queryFn: () => authClient.organization.list(),
	staleTime: 5 * 60 * 1000,
};
