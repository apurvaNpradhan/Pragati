import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { GitHubIcon, GoogleIcon } from "@/components/ui/icons";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function SocialAuth() {
	const { toast } = useToast();
	const [isLoading, setIsLoading] = useState<string | null>(null);

	const handleSocialSignIn = async (provider: "google" | "github") => {
		setIsLoading(provider);
		try {
			await authClient.signIn.social({
				provider,
				callbackURL: "/(app)/(home)",
				newUserCallbackURL: "/(onboarding)/setup-profile",
			});
		} catch {
			toast({
				title: "Error",
				description: `Failed to sign in with ${provider}`,
				variant: "error",
			});
		} finally {
			setIsLoading(null);
		}
	};

	return (
		<View style={{ gap: 16 }}>
			<View style={{ flexDirection: "row", gap: 12 }}>
				<Button
					variant="outline"
					onPress={() => handleSocialSignIn("github")}
					style={{ flex: 1, flexDirection: "row", gap: 8 }}
					loading={isLoading === "github"}
				>
					<GitHubIcon size={20} />
					<Text>GitHub</Text>
				</Button>
				<Button
					variant="outline"
					onPress={() => handleSocialSignIn("google")}
					style={{ flex: 1, flexDirection: "row", gap: 8 }}
					loading={isLoading === "google"}
				>
					<GoogleIcon size={20} />
					<Text>Google</Text>
				</Button>
			</View>

			<View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
				<View
					style={{
						flex: 1,
						height: 1,
						backgroundColor: "rgba(113, 113, 122, 0.2)",
					}}
				/>
				<Text variant="caption">Or continue with</Text>
				<View
					style={{
						flex: 1,
						height: 1,
						backgroundColor: "rgba(113, 113, 122, 0.2)",
					}}
				/>
			</View>
		</View>
	);
}
