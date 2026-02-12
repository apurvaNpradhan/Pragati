import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable } from "react-native";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { useColor } from "@/hooks/useColor";
import { authClient } from "@/lib/auth-client";
import { queryClient } from "@/utils/trpc";
import { SocialAuth } from "./social-auth";

const signUpSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	email: z.string().email("Invalid email address"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignUpValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
	const {
		control,
		handleSubmit,
		formState: { errors },
	} = useForm<SignUpValues>({
		resolver: zodResolver(signUpSchema),
		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
	});
	const muted = useColor("mutedForeground");

	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { toast } = useToast();

	async function onSubmit(data: SignUpValues) {
		setIsLoading(true);
		setError(null);

		await authClient.signUp.email(
			{
				name: data.name,
				email: data.email,
				password: data.password,
			},
			{
				onError(ctx: { error: { message?: string } }) {
					toast({
						title: "Error",
						description: ctx.error?.message || "Failed to sign up",
						variant: "error",
					});
					setError(ctx.error?.message || "Failed to sign up");
					setIsLoading(false);
				},
				async onSuccess() {
					toast({
						title: "Success",
						description: "Account created successfully!",
						variant: "success",
					});
					useOnboardingStore.setState({
						profileCompleted: false,
						step1Completed: false,
					});
					await queryClient.refetchQueries({ queryKey: ["session"] });
					router.replace("/(onboarding)/setup-profile" as any);
				},
				onFinished() {
					setIsLoading(false);
				},
			},
		);
	}

	const errorColor = useColor("destructive");

	return (
		<View style={{ gap: 16 }}>
			<View style={{ gap: 4 }}>
				<Text variant="heading">Create Account</Text>
				<Text variant="caption">Sign up to get started</Text>
			</View>

			{error && (
				<View
					style={{
						padding: 12,
						backgroundColor: `${errorColor}15`,
						borderRadius: 12,
						borderWidth: 1,
						borderColor: `${errorColor}30`,
					}}
				>
					<Text style={{ color: errorColor, fontSize: 14, fontWeight: "500" }}>
						{error}
					</Text>
				</View>
			)}

			<SocialAuth />

			<View style={{ gap: 12 }}>
				<Controller
					control={control}
					name="name"
					render={({ field: { onChange, onBlur, value } }) => (
						<Input
							label="Name"
							placeholder="John Doe"
							icon={User}
							value={value}
							onChangeText={onChange}
							onBlur={onBlur}
							error={errors.name?.message}
						/>
					)}
				/>

				<Controller
					control={control}
					name="email"
					render={({ field: { onChange, onBlur, value } }) => (
						<Input
							label="Email"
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

				<Controller
					control={control}
					name="password"
					render={({ field: { onChange, onBlur, value } }) => (
						<Input
							label="Password"
							placeholder="••••••••"
							icon={Lock}
							value={value}
							onChangeText={onChange}
							onBlur={onBlur}
							error={errors.password?.message}
							secureTextEntry={!showPassword}
							rightComponent={
								<Pressable onPress={() => setShowPassword(!showPassword)}>
									{showPassword ? (
										<EyeOff size={22} color={muted} />
									) : (
										<Eye size={22} color={muted} />
									)}
								</Pressable>
							}
						/>
					)}
				/>

				<Button
					onPress={handleSubmit(onSubmit)}
					loading={isLoading}
					style={{ marginTop: 8 }}
				>
					Create Account
				</Button>
			</View>
		</View>
	);
}
