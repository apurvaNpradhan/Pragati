import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { ChevronLeft, Mail } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient } from "@/lib/auth-client";

const forgotPasswordSchema = z.object({
	email: z.string().email("Invalid email address"),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
	const router = useRouter();
	const { toast } = useToast();
	const text = useColor("text");
	const [isLoading, setIsLoading] = useState(false);

	const {
		control,
		handleSubmit,
		formState: { errors },
	} = useForm<ForgotPasswordValues>({
		resolver: zodResolver(forgotPasswordSchema),
		defaultValues: {
			email: "",
		},
	});

	async function onSubmit(data: ForgotPasswordValues) {
		setIsLoading(true);
		try {
			const { error } = await authClient.forgetPassword({
				email: data.email,
				redirectTo: "/reset-password",
			});

			if (error) throw error;

			toast({
				title: "Success",
				description: "Password reset email sent. Please check your inbox.",
				variant: "success",
			});
			router.back();
		} catch (error) {
			toast({
				title: "Error",
				description:
					error instanceof Error ? error.message : "Failed to send reset email",
				variant: "error",
			});
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<SafeAreaView style={styles.container} edges={["top"]}>
			<View style={styles.header}>
				<Pressable
					onPress={() => router.back()}
					style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
				>
					<ChevronLeft size={24} color={text} />
				</Pressable>
				<Text style={styles.title}>Forgot Password</Text>
				<View style={{ width: 24 }} />
			</View>

			<View style={styles.content}>
				<Text style={styles.description}>
					Enter your email address and we&apos;ll send you a link to reset your
					password.
				</Text>

				<View style={styles.form}>
					<Controller
						control={control}
						name="email"
						render={({ field: { onChange, onBlur, value } }) => (
							<Input
								placeholder="email@example.com"
								icon={Mail}
								value={value}
								onChangeText={onChange}
								onBlur={onBlur}
								error={errors.email?.message}
								keyboardType="email-address"
								autoCapitalize="none"
							/>
						)}
					/>

					<Button
						onPress={handleSubmit(onSubmit)}
						loading={isLoading}
						style={styles.button}
					>
						Send Reset Link
					</Button>
				</View>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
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
	title: {
		fontSize: 18,
		fontWeight: "bold",
	},
	content: {
		flex: 1,
		padding: 24,
		gap: 24,
	},
	description: {
		fontSize: 16,
		color: "#666",
		lineHeight: 24,
	},
	form: {
		gap: 16,
	},
	button: {
		marginTop: 8,
	},
});
