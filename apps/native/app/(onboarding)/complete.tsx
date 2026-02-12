import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";

export default function CompleteScreen() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const toast = useToast();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);
	const step1Completed = useOnboardingStore((state) => state.step1Completed);
	const form = useForm({});

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			router.replace("/setup-profile" as any);
		} else if (!step1Completed) {
			router.replace("/step-1" as any);
		}
	}, [profileCompleted, step1Completed, router]);

	const onSubmit = async () => {
		try {
			await authClient.updateUser({
				onboardingCompleted: new Date(),
			});

			await queryClient.invalidateQueries({
				queryKey: sessionQueryOptions.queryKey,
			});

			await queryClient.refetchQueries({
				queryKey: sessionQueryOptions.queryKey,
			});

			toast.success("Onboarding completed successfully");

			router.replace("/(app)/(home)");
		} catch {
			toast.error("Failed to complete onboarding");
		}
	};

	return (
		<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
			<View style={styles.container}>
				<Text variant="title" style={{ textAlign: "center" }}>
					All Caught Up!
				</Text>

				<Button
					onPress={form.handleSubmit(onSubmit)}
					loading={form.formState.isSubmitting}
					style={styles.button}
				>
					Finish onboarding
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
	description: {
		fontSize: 16,
		textAlign: "center",
		color: "#666",
		marginTop: 8,
	},
	button: {
		marginTop: "auto",
		flex: 1,
		marginBottom: 24,
	},
});
