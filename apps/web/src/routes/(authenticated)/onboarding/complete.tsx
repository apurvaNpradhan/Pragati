import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";

export const Route = createFileRoute("/(authenticated)/onboarding/complete")({
	component: RouteComponent,
});

function RouteComponent() {
	const { queryClient } = Route.useRouteContext();
	const navigate = useNavigate();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);
	const step1Completed = useOnboardingStore((state) => state.step1Completed);
	const form = useForm({});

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

			navigate({ to: "/home", replace: true });
		} catch {
			toast.error("Failed to complete onboarding");
		}
	};

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			navigate({ to: "/onboarding/setup-profile", replace: true });
		} else if (!step1Completed) {
			navigate({ to: "/onboarding/step-1", replace: true });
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
							Finish onboarding
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
