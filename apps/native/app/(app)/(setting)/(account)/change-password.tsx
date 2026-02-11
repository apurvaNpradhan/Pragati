import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { ChevronLeft, Eye, EyeOff } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient } from "@/lib/auth-client";

const passwordSchema = z
	.object({
		currentPassword: z.string().min(1, "Current password is required"),
		newPassword: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string().min(1, "Please confirm your password"),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"],
	});

type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ChangePasswordScreen() {
	const router = useRouter();
	const text = useColor("text");
	const toast = useToast();
	const [isLoading, setIsLoading] = useState(false);
	const [showCurrentPassword, setShowCurrentPassword] = useState(false);
	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	const {
		control,
		handleSubmit,
		formState: { errors },
	} = useForm<PasswordFormValues>({
		resolver: zodResolver(passwordSchema),
		defaultValues: {
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},
	});

	const onSubmit = async (values: PasswordFormValues) => {
		setIsLoading(true);
		try {
			const { error } = await authClient.changePassword({
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
				revokeOtherSessions: true,
			});

			if (error) {
				throw error;
			}

			toast.success("Success", "Password updated successfully");
			router.back();
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to update password";
			toast.error("Error", message);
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
					<Text style={styles.heading}>Change Password</Text>
					<View style={{ width: 24 }} />
				</View>

				<ScrollView
					style={styles.scrollView}
					contentContainerStyle={styles.content}
				>
					<View style={styles.descriptionContainer}>
						<Text style={styles.description}>
							Ensure your account is using a long, random password to stay
							secure.
						</Text>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">Current Password</Text>
						<Controller
							control={control}
							name="currentPassword"
							render={({ field: { onChange, onBlur, value } }) => (
								<Input
									onBlur={onBlur}
									onChangeText={onChange}
									value={value}
									placeholder="Current password"
									variant="filled"
									secureTextEntry={!showCurrentPassword}
									error={errors.currentPassword?.message}
									rightComponent={() => (
										<Pressable
											onPress={() =>
												setShowCurrentPassword(!showCurrentPassword)
											}
										>
											{showCurrentPassword ? (
												<EyeOff size={20} color={text} />
											) : (
												<Eye size={20} color={text} />
											)}
										</Pressable>
									)}
								/>
							)}
						/>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">New Password</Text>
						<Controller
							control={control}
							name="newPassword"
							render={({ field: { onChange, onBlur, value } }) => (
								<Input
									onBlur={onBlur}
									onChangeText={onChange}
									value={value}
									placeholder="New password"
									variant="filled"
									secureTextEntry={!showNewPassword}
									error={errors.newPassword?.message}
									rightComponent={() => (
										<Pressable
											onPress={() => setShowNewPassword(!showNewPassword)}
										>
											{showNewPassword ? (
												<EyeOff size={20} color={text} />
											) : (
												<Eye size={20} color={text} />
											)}
										</Pressable>
									)}
								/>
							)}
						/>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">Confirm New Password</Text>
						<Controller
							control={control}
							name="confirmPassword"
							render={({ field: { onChange, onBlur, value } }) => (
								<Input
									onBlur={onBlur}
									onChangeText={onChange}
									value={value}
									placeholder="Confirm password"
									variant="filled"
									secureTextEntry={!showConfirmPassword}
									error={errors.confirmPassword?.message}
									rightComponent={() => (
										<Pressable
											onPress={() =>
												setShowConfirmPassword(!showConfirmPassword)
											}
										>
											{showConfirmPassword ? (
												<EyeOff size={20} color={text} />
											) : (
												<Eye size={20} color={text} />
											)}
										</Pressable>
									)}
								/>
							)}
						/>
					</View>

					<Button
						style={styles.button}
						onPress={handleSubmit(onSubmit)}
						disabled={isLoading}
					>
						<Text style={styles.buttonText}>
							{isLoading ? "Updating..." : "Update Password"}
						</Text>
					</Button>
				</ScrollView>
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
	scrollView: {
		flex: 1,
	},
	content: {
		padding: 24,
		gap: 24,
	},
	descriptionContainer: {
		marginBottom: 8,
	},
	description: {
		fontSize: 14,
		opacity: 0.7,
		lineHeight: 20,
	},
	inputContainer: {
		gap: 8,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
		color: "white",
	},
});
