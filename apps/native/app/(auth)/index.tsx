import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import { useColor } from "@/hooks/useColor";

export default function AuthScreen() {
	const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
	const backgroundColor = useColor("background");

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor }} edges={["top"]}>
			<View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
				{mode === "sign-in" ? <SignInForm /> : <SignUpForm />}
				<View
					style={{
						marginTop: 24,
						flexDirection: "row",
						justifyContent: "center",
						alignItems: "center",
						gap: 8,
					}}
				>
					<Text variant="caption">
						{mode === "sign-in"
							? "Don't have an account?"
							: "Already have an account?"}
					</Text>
					<Button
						variant="link"
						onPress={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}
					>
						{mode === "sign-in" ? "Create Account" : "Sign In"}
					</Button>
				</View>
			</View>
		</SafeAreaView>
	);
}
