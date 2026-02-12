import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export default function Step1Screen() {
	const router = useRouter();
	const form = useForm({});

	const onSubmit = async () => {
		useOnboardingStore.setState({
			step1Completed: true,
		});
		router.push("/complete" as any);
	};

	return (
		<View style={styles.container}>
			<Card style={styles.card}>
				<CardContent style={styles.content}>
					<Text style={styles.title}>Welcome to Zenkai</Text>
					<Text style={styles.description}>
						Let's get started with your journey. This is the first step of your
						onboarding.
					</Text>
					<Button
						onPress={form.handleSubmit(onSubmit)}
						loading={form.formState.isSubmitting}
						style={styles.button}
					>
						Complete Step 1
					</Button>
				</CardContent>
			</Card>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		padding: 20,
	},
	card: {
		width: "100%",
	},
	content: {
		gap: 16,
	},
	title: {
		fontSize: 24,
		fontWeight: "bold",
		textAlign: "center",
	},
	description: {
		fontSize: 16,
		textAlign: "center",
		color: "#666",
	},
	button: {
		marginTop: 8,
	},
});
