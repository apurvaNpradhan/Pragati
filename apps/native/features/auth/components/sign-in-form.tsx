import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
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
import { authClient, sessionQueryOptions } from "@/lib/auth-client";
import { queryClient } from "@/utils/trpc";
import { SocialAuth } from "./social-auth";

const signInSchema = z.object({
	email: z.string().email("Invalid email address"),
	password: z.string().min(8, "Password must be at least 8 characters"),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInForm() {
	const {
		control,
		handleSubmit,
		formState: { errors },
	} = useForm<SignInValues>({
		resolver: zodResolver(signInSchema),
		defaultValues: {
			email: "",
			password: "",
		},
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [showPassword, setShowPassword] = useState(false);
	const { toast } = useToast();

	async function onSubmit(data: SignInValues) {
		setIsLoading(true);
		setError(null);

		await authClient.signIn.email(
			{
				email: data.email,
				password: data.password,
			},
			{
				onError(ctx: { error: { message?: string } }) {
					setError(ctx.error?.message || "Invalid email or password");
					toast({
						title: "Error",
						description: ctx.error?.message || "Invalid email or password",
						variant: "error",
					});
					setIsLoading(false);
				},
				async onSuccess() {
					toast({
						title: "Success",
						description: "Signed in successfully!",
						variant: "success",
					});
					useOnboardingStore.setState({
						profileCompleted: false,
						step1Completed: false,
					});
					const res = await queryClient.fetchQuery(sessionQueryOptions);
					if (res?.session) {
						if (!res.user?.onboardingCompleted) {
							router.replace("/(onboarding)/setup-profile");
						} else {
							router.replace("/(app)/(home)");
						}
					}
				},
			},
		);
	}

	const errorColor = useColor("red");
	const muted = useColor("mutedForeground");
	return (
		<View style={{ gap: 16 }}>
			<View style={{ gap: 4 }}>
				<Text variant="heading">Welcome Back</Text>
				<Text variant="caption">Sign in to your account</Text>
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
							secureTextEntry={!showPassword}
							placeholder="••••••••"
							icon={Lock}
							value={value}
							onChangeText={onChange}
							onBlur={onBlur}
							error={errors.password?.message}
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

				<Pressable
					onPress={() => router.push("/(auth)/forgot-password")}
					style={({ pressed }) => ({
						alignSelf: "flex-end",
						opacity: pressed ? 0.7 : 1,
					})}
				>
					<Text variant="caption" style={{ color: muted }}>
						Forgot Password?
					</Text>
				</Pressable>

				<Button
					onPress={handleSubmit(onSubmit)}
					loading={isLoading}
					style={{ marginTop: 8 }}
				>
					Sign In
				</Button>
			</View>
		</View>
	);
}
