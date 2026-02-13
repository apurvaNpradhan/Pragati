import { env } from "@zenkai/env/web";

export function getR2ImageUrl(key: string) {
	return `${env.VITE_R2_URL}/${key}`;
}
