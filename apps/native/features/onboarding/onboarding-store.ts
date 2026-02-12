import AsyncStorage from "@react-native-async-storage/async-storage";
import z from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const onboardingSchema = z.object({
	step1Completed: z.boolean().default(false),
	profileCompleted: z.boolean().default(false),
});

export type OnboardingSchema = z.infer<typeof onboardingSchema>;
type OnboardingState = OnboardingSchema & {
	setData: (data: Partial<OnboardingSchema>) => void;
};

export const useOnboardingStore = create<OnboardingState>()(
	persist(
		(set) => ({
			step1Completed: false,
			profileCompleted: false,
			setData: (data) => set(data),
		}),
		{
			name: "onboarding-storage",
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
