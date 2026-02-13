import { env } from "@zenkai/env/native";

export function getR2ImageUrl(key: string) {
	return `${env.EXPO_PUBLIC_R2_URL}/${key}`;
}
