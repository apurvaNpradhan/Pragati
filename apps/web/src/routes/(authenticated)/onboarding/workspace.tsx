import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import NewWorkspaceModal, {
	type NewWorkspaceValues,
} from "@/features/onboarding/components/workspace";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";

export const Route = createFileRoute("/(authenticated)/onboarding/workspace")({
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();
	const profileCompleted = useOnboardingStore(
		(state) => state.profileCompleted,
	);
	const name = useOnboardingStore((state) => state.name);
	const slug = useOnboardingStore((state) => state.slug);

	const onSubmit = async (values: NewWorkspaceValues) => {
		useOnboardingStore.setState({
			name: values.name,
			slug: values.slug,
			logo: values.logo,
		});
		navigate({ to: "/onboarding/complete", replace: true });
	};

	useEffect(() => {
		if (!useOnboardingStore.persist.hasHydrated()) return;
		if (!profileCompleted) {
			navigate({ to: "/onboarding/setup-profile", replace: true });
		} else if (name && slug) {
			navigate({ to: "/onboarding/complete", replace: true });
		}
	}, [profileCompleted, name, slug, navigate]);

	return (
		<div className="flex h-svh w-full items-center justify-center">
			<NewWorkspaceModal onComplete={onSubmit} />
		</div>
	);
}
