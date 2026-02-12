import { Redirect } from "expo-router";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export default function OnboardingIndex() {
	const { profileCompleted, step1Completed } = useOnboardingStore.getState();

	if (!profileCompleted) {
		return <Redirect href={"/setup-profile" as any} />;
	}

	if (!step1Completed) {
		return <Redirect href={"/step-1" as any} />;
	}

	return <Redirect href={"/complete" as any} />;
}
