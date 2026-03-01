import { useQuery } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Camera, ChevronLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";
import { getImageUrl } from "@/lib/get-r2-image-url";
import { uploadImagePresigned } from "@/lib/upload-presigned";
import { queryClient } from "@/utils/trpc";

type FormValues = {
	name: string;
};

export default function PersonalInformationScreen() {
	const router = useRouter();
	const text = useColor("text");
	const { data: session } = useQuery(sessionQueryOptions);
	const { warning, error: showError } = useToast();
	const [isLoading, setIsLoading] = useState(false);
	console.log(session?.user);

	const {
		control,
		handleSubmit,
		reset,
		watch,
		formState: { isDirty },
	} = useForm<FormValues>({
		defaultValues: {
			name: session?.user?.name ?? "",
		},
	});

	useEffect(() => {
		reset({
			name: session?.user?.name ?? "",
		});
	}, [session?.user?.name, reset]);

	const watchedName = watch("name");

	const handleAvatarPress = async () => {
		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ["images"],
				allowsEditing: true,
				aspect: [1, 1],
				quality: 1,
			});
			if (!result.canceled && result.assets[0]) {
				const asset = result.assets[0];
				setIsLoading(true);
				if (asset) {
					const { key } = await uploadImagePresigned(asset);
					await authClient.updateUser({
						image: key,
					});
				}

				await queryClient.invalidateQueries({ queryKey: ["session"] });

				warning("Success", "Avatar updated successfully");
			}
		} catch (error) {
			console.error("Error picking/uploading image:", error);
			showError("Error", "Failed to upload avatar");
		} finally {
			setIsLoading(false);
		}
	};

	const onSubmit = async ({ name }: FormValues) => {
		const trimmed = name.trim();
		if (!trimmed || trimmed === session?.user?.name) return;

		setIsLoading(true);

		try {
			await authClient.updateUser(
				{ name: trimmed },
				{
					onSuccess: async () => {
						warning("Success", "Profile updated successfully");
						await queryClient.invalidateQueries({ queryKey: ["session"] });
						reset({ name: trimmed });
					},
					onError: (ctx) => {
						showError(
							"Error",
							ctx.error?.message || "Failed to update profile",
						);
					},
				},
			);
		} catch {
			showError("Error", "An unexpected error occurred");
		} finally {
			setIsLoading(false);
		}
	};
	return (
		<SafeAreaView edges={["top"]} style={styles.safeArea}>
			<View style={styles.container}>
				<View style={styles.header}>
					<Pressable
						onPress={() => router.back()}
						style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
					>
						<ChevronLeft size={24} color={text} />
					</Pressable>
					<Text style={styles.heading}>Personal Info</Text>
					<View style={{ width: 24 }} />
				</View>

				<View style={styles.content}>
					<View style={{ alignItems: "center", marginBottom: 8 }}>
						<Pressable
							onPress={handleAvatarPress}
							style={styles.avatarContainer}
						>
							<Avatar size={100}>
								{session?.user?.image ? (
									<AvatarImage
										source={{ uri: getImageUrl(session.user.image) }}
									/>
								) : (
									<AvatarFallback
										style={{ backgroundColor: "rgba(113, 113, 122, 0.1)" }}
										textStyle={{ fontSize: 32, fontWeight: "bold" }}
									>
										{session?.user?.name?.charAt(0) || "U"}
									</AvatarFallback>
								)}
							</Avatar>
							<View style={styles.cameraIcon}>
								<Camera size={20} color="white" />
							</View>
						</Pressable>
						<Text variant="caption" style={{ marginTop: 12 }}>
							Tap to change avatar
						</Text>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">Name</Text>
						<Controller
							control={control}
							name="name"
							rules={{ required: true }}
							render={({ field: { value, onChange } }) => (
								<Input
									variant="filled"
									value={value}
									onChangeText={onChange}
									placeholder="Enter your name"
								/>
							)}
						/>
					</View>
					{isDirty && (
						<Button
							onPress={handleSubmit(onSubmit)}
							loading={isLoading}
							disabled={
								isLoading ||
								!watchedName?.trim() ||
								watchedName === session?.user?.name ||
								!isDirty
							}
							style={styles.button}
						>
							<Text style={styles.buttonText}>Save Changes</Text>
						</Button>
					)}
				</View>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},
	container: {
		flex: 1,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 12,
	},
	heading: {
		fontSize: 20,
		fontWeight: "bold",
	},
	inputContainer: {
		gap: 4,
	},
	content: {
		padding: 24,
		gap: 24,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
	},
	avatarContainer: {
		position: "relative",
	},
	cameraIcon: {
		position: "absolute",
		bottom: 0,
		right: 0,
		backgroundColor: "#000",
		width: 36,
		height: 36,
		borderRadius: 18,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 3,
		borderColor: "white",
	},
});
