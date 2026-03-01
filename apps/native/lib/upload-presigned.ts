import type { ImagePickerAsset } from "expo-image-picker";
import { trpcClient } from "@/utils/trpc";

export async function uploadImagePresigned(file: ImagePickerAsset) {
	const { presignedUrl, publicUrl, key } =
		await trpcClient.upload.getPresignedUrl.mutate({
			filename: file.fileName ?? `image-${Date.now()}.jpg`,
			contentType: file.mimeType ?? "image/jpeg",
			fileType: "image",
		});
	const response = await fetch(file.uri);
	const blob = await response.blob();
	const uploadResponse = await fetch(presignedUrl, {
		method: "PUT",
		body: blob,
		headers: {
			"Content-Type": file.mimeType ?? "image/jpeg",
		},
	});

	if (!uploadResponse.ok) {
		throw new Error("Upload failed");
	}

	/*   await trpcClient.upload.confirmUpload.mutate({
    key,
    url: publicUrl,
    filename: file.name,
    size: file.size,
    mimetype: file.type,
  }); */

	return {
		key,
		publicUrl,
	};
}

export async function uploadVideoPresigned(file: File) {
	const { presignedUrl, key, publicUrl } =
		await trpcClient.upload.getPresignedUrl.mutate({
			filename: file.name,
			contentType: file.type,
			fileType: "video",
		});

	const uploadResponse = await fetch(presignedUrl, {
		method: "PUT",
		body: file,
		headers: {
			"Content-Type": file.type,
		},
	});

	if (!uploadResponse.ok) {
		throw new Error("Upload failed");
	}

	/*   await trpcClient.upload.confirmUpload.mutate({
    key,
    url: publicUrl,
    filename: file.name,
    size: file.size,
    mimetype: file.type,
  }); */

	return { key, publicUrl };
}
