import { env } from "@pragati/env/web";

export function getImageUrl(path: string) {
	if (path.startsWith("http")) {
		return path;
	}
	return `${env.VITE_R2_URL}/${path}`;
}
