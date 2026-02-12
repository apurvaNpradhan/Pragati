import { expoClient } from "@better-auth/expo/client";
import { queryOptions } from "@tanstack/react-query";
import type { auth } from "@zenkai/auth";
import { env } from "@zenkai/env/native";
import {
	customSessionClient,
	inferAdditionalFields,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

export const authClient = createAuthClient({
	baseURL: env.EXPO_PUBLIC_SERVER_URL,
	plugins: [
		customSessionClient<typeof auth>(),
		inferAdditionalFields<typeof auth>(),

		expoClient({
			scheme: Constants.expoConfig?.scheme as string,
			storagePrefix: Constants.expoConfig?.scheme as string,
			storage: SecureStore,
		}),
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
