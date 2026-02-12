import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";

export default function CompleteScreen() {
	const router = useRouter();
	const queryClient = useQueryClient();
	const toast = useToast();
	const step1Completed = useOnboardingStore((state) => state.step1Completed);
	const form = useForm({});

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!step1Completed) {
			router.replace("/step-1");
		}
	}, [step1Completed, router]);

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
		<View style={styles.container}>
			<Card style={styles.card}>
				<CardContent style={styles.content}>
					<Text style={styles.title}>All Caught Up!</Text>
					<Text style={styles.description}>
						You're all set to start using Zenkai. Click below to finish the
						onboarding.
					</Text>
					<Button
						onPress={form.handleSubmit(onSubmit)}
						loading={form.formState.isSubmitting}
						style={styles.button}
					>
						Finish onboarding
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
