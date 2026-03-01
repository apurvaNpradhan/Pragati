import AsyncStorage from "@react-native-async-storage/async-storage";
import z from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const onboardingSchema = z.object({
	name: z.string().min(2, {
		message: "Workspace name must be at least 2 characters.",
	}),
	slug: z.string().min(2, {
		message: "Slug must be at least 2 characters.",
	}),
	logo: z.string().optional(),
	profileCompleted: z.boolean().default(false),
});

export type OnboardingSchema = z.infer<typeof onboardingSchema>;
type OnboardingState = OnboardingSchema & {
	setData: (data: Partial<OnboardingSchema>) => void;
};

export const useOnboardingStore = create<OnboardingState>()(
	persist(
		(set, get, store) => ({
			name: "",
			slug: "",
			logo: "",
			profileCompleted: false,
			setData: (data) => set(data),
			reset: () => {
				set(store.getInitialState());
			},
		}),
		{
			name: "onboarding-storage",
			storage: createJSONStorage(() => AsyncStorage),
		},
	),
);
