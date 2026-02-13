import { useQuery } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { Camera } from "lucide-react-native";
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
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";
import { getR2ImageUrl } from "@/lib/get-r2-image-url";
import { uploadImagePresigned } from "@/lib/upload-presigned";
import { queryClient } from "@/utils/trpc";

export default function SetupProfileScreen() {
	const router = useRouter();
	const { data: session } = useQuery(sessionQueryOptions);
	const user = session?.user;
	const { toast } = useToast();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (profileCompleted) {
			router.replace("/step-1");
		}
	}, [profileCompleted, router]);

	const [isUpdating, setIsUpdating] = useState(false);

	const {
		control,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm({
		defaultValues: {
			name: user?.name || "",
		},
	});

	useEffect(() => {
		if (user?.name) {
			reset({ name: user.name });
		}
	}, [user?.name, reset]);

	const onSubmit = async (data: { name: string }) => {
		if (!data.name) {
			toast({
				title: "Error",
				description: "Please enter your name",
				variant: "error",
			});
			return;
		}

		setIsUpdating(true);
		try {
			await authClient.updateUser({
				name: data.name,
			});
			useOnboardingStore.setState({ profileCompleted: true });
			router.replace("/step-1");
		} catch {
			toast({
				title: "Error",
				description: "Failed to update profile",
				variant: "error",
			});
		} finally {
			setIsUpdating(false);
		}
	};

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
				setIsUpdating(true);

				if (asset.file) {
					const { key } = await uploadImagePresigned(asset.file);

					await authClient.updateUser({
						image: key,
					});
				}

				await queryClient.invalidateQueries({ queryKey: ["session"] });

				toast({
					title: "Success",
					description: "Avatar updated successfully",
				});
			}
		} catch (error) {
			console.error("Error picking/uploading image:", error);
			toast({
				title: "Error",
				description: "Failed to upload avatar",
				variant: "error",
			});
		} finally {
			setIsUpdating(false);
		}
	};

	return (
		<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
			<View style={styles.container}>
				<View style={{ gap: 8, alignItems: "center", marginBottom: 32 }}>
					<Text variant="title" style={{ fontSize: 24 }}>
						Setup your profile
					</Text>
					<Text variant="caption" style={{ textAlign: "center" }}>
						Let others know who you are by setting up your name and avatar.
					</Text>
				</View>

				<View style={{ alignItems: "center", marginBottom: 32 }}>
					<Pressable onPress={handleAvatarPress} style={styles.avatarContainer}>
						<Avatar size={100}>
							{user?.image ? (
								<AvatarImage source={{ uri: getR2ImageUrl(user.image) }} />
							) : (
								<AvatarFallback
									style={{ backgroundColor: "rgba(113, 113, 122, 0.1)" }}
									textStyle={{ fontSize: 32, fontWeight: "bold" }}
								>
									{user?.name?.charAt(0) || "U"}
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

				<View style={{ gap: 20 }}>
					<Controller
						control={control}
						name="name"
						rules={{ required: "Name is required" }}
						render={({ field: { onChange, onBlur, value } }) => (
							<Input
								label="Full Name"
								placeholder="Enter your name"
								value={value}
								onChangeText={onChange}
								onBlur={onBlur}
								error={errors.name?.message}
							/>
						)}
					/>

					<Button
						onPress={handleSubmit(onSubmit)}
						loading={isUpdating}
						style={styles.button}
					>
						Continue
					</Button>
				</View>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingHorizontal: 20,
		paddingTop: 40,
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
	button: {
		marginTop: 20,
	},
});
