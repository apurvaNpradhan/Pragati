import { env } from "@pragati/env/native";

export function getImageUrl(path: string) {
	if (path.startsWith("http")) {
		return path;
	}
	return `${env.EXPO_PUBLIC_R2_URL}/${path}`;
}
