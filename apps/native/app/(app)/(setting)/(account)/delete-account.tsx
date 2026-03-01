import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { AlertTriangle, ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";

export default function DeleteAccountScreen() {
	const router = useRouter();
	const text = useColor("text");
	const red = useColor("red");
	const toast = useToast();
	const { data: session } = useQuery(sessionQueryOptions);
	const userEmail = session?.user?.email || "";
	const [isLoading, setIsLoading] = useState(false);

	const deleteSchema = z.object({
		email: z
			.string()
			.email("Invalid email")
			.refine((val) => val === userEmail, {
				message: "Email doesn't match your account email",
			}),
	});

	type DeleteFormValues = z.infer<typeof deleteSchema>;

	const {
		control,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm<DeleteFormValues>({
		resolver: zodResolver(deleteSchema),
		defaultValues: {
			email: "",
		},
		mode: "onChange",
	});

	const onSubmit = async () => {
		setIsLoading(true);
		try {
			const { data, error } = await authClient.deleteUser({
				callbackURL: "pragati://goodbye",
			});

			if (error) {
				throw error;
			}
			if (data.success) {
				toast.success(
					"Process started",
					"Account deletion process started. Please check your email to confirm.",
				);
			}

			router.replace("/(auth)");
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to delete account";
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
					<Text style={styles.heading}>Delete Account</Text>
					<View style={{ width: 24 }} />
				</View>

				<View style={styles.content}>
					<View style={styles.warningContainer}>
						<AlertTriangle size={32} color={red} />
						<Text style={styles.warningTitle}>This action is permanent</Text>
						<Text style={styles.warningDescription}>
							This action is permanent and cannot be undone. All your data,
							including projects and workspaces, will be permanently removed.
						</Text>
					</View>

					<View style={styles.inputContainer}>
						<Text style={styles.inputLabel}>
							Please type in your email to confirm:{" "}
							<Text style={styles.userEmailText}>{userEmail}</Text>
						</Text>
						<Controller
							control={control}
							name="email"
							render={({ field: { onChange, onBlur, value } }) => (
								<Input
									onBlur={onBlur}
									onChangeText={onChange}
									value={value}
									placeholder={userEmail}
									variant="filled"
									autoCapitalize="none"
									keyboardType="email-address"
									error={errors.email?.message}
								/>
							)}
						/>
					</View>

					<Button
						variant="destructive"
						style={styles.button}
						onPress={handleSubmit(onSubmit)}
						disabled={isLoading || !isValid}
					>
						<Text style={styles.buttonText}>
							{isLoading ? "Processing..." : "Permanently Delete Account"}
						</Text>
					</Button>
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
	content: {
		padding: 24,
		gap: 32,
	},
	warningContainer: {
		alignItems: "center",
		gap: 12,
	},
	warningTitle: {
		fontSize: 18,
		fontWeight: "bold",
		textAlign: "center",
	},
	warningDescription: {
		fontSize: 14,
		opacity: 0.7,
		textAlign: "center",
		paddingHorizontal: 20,
		lineHeight: 20,
	},
	inputContainer: {
		gap: 12,
	},
	inputLabel: {
		fontSize: 14,
		opacity: 0.8,
	},
	userEmailText: {
		fontWeight: "bold",
		opacity: 1,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
		color: "white",
	},
});
