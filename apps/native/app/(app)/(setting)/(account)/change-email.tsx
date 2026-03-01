import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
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

const emailSchema = z.object({
	newEmail: z.string().email("Invalid email address"),
});

type EmailFormValues = z.infer<typeof emailSchema>;

export default function ChangeEmailScreen() {
	const router = useRouter();
	const text = useColor("text");
	const toast = useToast();
	const { data: session } = useQuery(sessionQueryOptions);
	const currentEmail = session?.user?.email || "";
	const [isLoading, setIsLoading] = useState(false);

	const {
		control,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<EmailFormValues>({
		resolver: zodResolver(emailSchema),
		defaultValues: {
			newEmail: "",
		},
	});

	const onSubmit = async (values: EmailFormValues) => {
		if (values.newEmail === currentEmail) {
			setError("newEmail", {
				message: "New email must be different from current email",
			});
			return;
		}

		setIsLoading(true);
		try {
			const { error } = await authClient.changeEmail({
				newEmail: values.newEmail,
				callbackURL: "pragati://dashboard",
			});

			if (error) {
				throw error;
			}

			toast.success(
				"Verification links sent",
				"Verification links sent to both your old and new email addresses.",
			);
			router.back();
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to change email";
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
					<Text style={styles.heading}>Change Email</Text>
					<View style={{ width: 24 }} />
				</View>

				<View style={styles.content}>
					<View style={styles.descriptionContainer}>
						<Text style={styles.description}>
							Enter your new email address below. You'll need to verify the
							change from both your current email and your new email.
						</Text>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">Current Email</Text>
						<Input
							value={currentEmail}
							editable={false}
							variant="filled"
							containerStyle={{ opacity: 0.7 }}
						/>
					</View>

					<View style={styles.inputContainer}>
						<Text variant="caption">New Email Address</Text>
						<Controller
							control={control}
							name="newEmail"
							render={({ field: { onChange, onBlur, value } }) => (
								<Input
									onBlur={onBlur}
									onChangeText={onChange}
									value={value}
									placeholder="new.email@example.com"
									variant="filled"
									keyboardType="email-address"
									autoCapitalize="none"
									error={errors.newEmail?.message}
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
							{isLoading ? "Processing..." : "Request Email Change"}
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
