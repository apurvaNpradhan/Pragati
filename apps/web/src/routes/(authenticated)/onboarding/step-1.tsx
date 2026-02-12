import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export const Route = createFileRoute("/(authenticated)/onboarding/step-1")({
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);
	const step1Completed = useOnboardingStore((state) => state.step1Completed);
	const form = useForm({});

	const onSubmit = async () => {
		useOnboardingStore.setState({
			step1Completed: true,
		});
		navigate({ to: "/onboarding/complete", replace: true });
	};

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			navigate({ to: "/onboarding/setup-profile", replace: true });
		} else if (step1Completed) {
			navigate({ to: "/onboarding/complete", replace: true });
		}
	}, [profileCompleted, step1Completed, navigate]);

	return (
		<div className="flex h-svh w-full items-center justify-center">
			<Card className="w-full max-w-md">
				<CardContent>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex flex-col gap-4"
					>
						<Button
							type="submit"
							className="mt-4 w-full"
							disabled={form.formState.isSubmitting}
						>
							Complete Step 1
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
