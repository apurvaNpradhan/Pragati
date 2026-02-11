import { queryOptions } from "@tanstack/react-query";
import { env } from "@zenkai/env/web";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	baseURL: env.VITE_SERVER_URL,
});

export const sessionQueryOptions = queryOptions({
	queryKey: ["session"],
	queryFn: async () => {
		const { data } = await authClient.getSession();
		return data;
	},
	staleTime: 24 * 60 * 60 * 1000,
});
