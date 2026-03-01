import { Link } from "@tanstack/react-router";
import { ArrowRight, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function UserAuthButton() {
	const { data: session, isPending } = authClient.useSession();

	if (isPending) {
		return (
			<Button variant="outline" disabled>
				Loading...
			</Button>
		);
	}

	if (session?.user) {
		const onboardingCompleted = session.user.onboardingCompleted;
		const activeSlug = session.session.activeOrganization?.slug;

		if (!onboardingCompleted || !activeSlug) {
			return (
				<Button asChild>
					<Link to="/onboarding">
						Complete Setup
						<ArrowRight className="ml-2 size-4" />
					</Link>
				</Button>
			);
		}

		return (
			<Button asChild>
				<Link to="/$slug/home" params={{ slug: activeSlug }}>
					Go to App
					<ArrowRight className="ml-2 size-4" />
				</Link>
			</Button>
		);
	}

	return (
		<Button asChild variant="outline">
			<Link to="/sign-in">
				Sign In
				<LogIn className="ml-2 size-4" />
			</Link>
		</Button>
	);
}
