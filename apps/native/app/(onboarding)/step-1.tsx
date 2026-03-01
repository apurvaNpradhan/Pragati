import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export default function Step1Screen() {
	const router = useRouter();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);
	const step1Completed = useOnboardingStore((state) => state.step1Completed);

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			router.replace("/setup-profile");
		} else if (step1Completed) {
			router.replace("/complete");
		}
	}, [profileCompleted, step1Completed, router]);

	const form = useForm({});

	const onSubmit = async () => {
		useOnboardingStore.setState({
			step1Completed: true,
		});
		router.replace("/complete");
	};

	return (
		<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
			<View style={styles.container}>
				<Text variant="title" style={{ textAlign: "center" }}>
					Welcome to pragati
				</Text>
				<Button
					onPress={form.handleSubmit(onSubmit)}
					loading={form.formState.isSubmitting}
					style={styles.button}
				>
					Complete Step 1
				</Button>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		flexDirection: "column",
		paddingHorizontal: 14,
	},

	button: {
		flex: 1,
		marginTop: "auto",
		marginBottom: 24,
	},
});
