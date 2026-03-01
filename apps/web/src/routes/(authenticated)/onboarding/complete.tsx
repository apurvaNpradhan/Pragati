import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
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
	const name = useOnboardingStore((state) => state.name);
	const slug = useOnboardingStore((state) => state.slug);
	const reset = useOnboardingStore((state) => state.reset);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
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
			reset();
			navigate({ to: "/$slug/home", params: { slug: slug! }, replace: true });
		} catch (error) {
			const message =
				error instanceof Error
					? error.message
					: "Failed to complete onboarding";
			toast.error(message);
		} finally {
			setIsSubmitting(false);
		}
	};

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			navigate({ to: "/onboarding/setup-profile", replace: true });
		} else if (!name || !slug) {
			navigate({ to: "/onboarding/workspace", replace: true });
		}
	}, [profileCompleted, name, slug, navigate]);

	return (
		<div className="flex h-svh w-full items-center justify-center">
			<Card className="w-full max-w-md">
				<CardContent>
					<form onSubmit={onSubmit} className="flex flex-col gap-4">
						<Button
							type="submit"
							className="mt-4 w-full"
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Completing...
								</>
							) : (
								"Finish onboarding"
							)}
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
