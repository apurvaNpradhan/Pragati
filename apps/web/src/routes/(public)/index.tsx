import { createFileRoute } from "@tanstack/react-router";
import { UserAuthButton } from "@/features/auth/components/user-auth-button";

export const Route = createFileRoute("/(public)/")({
	component: HomeComponent,
});

function HomeComponent() {
	return (
		<div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-24 text-center">
			<div className="fade-in slide-in-from-bottom-8 max-w-3xl animate-in space-y-8 duration-1000">
				<div className="space-y-4">
					<h1 className="bg-linear-to-br from-foreground to-foreground/60 bg-clip-text font-bold text-5xl text-transparent tracking-tight sm:text-7xl">
						The ultimate developer workspace
					</h1>
					<p className="mx-auto max-w-[600px] text-lg text-muted-foreground sm:text-xl">
						Zenkai is the project management tool built specifically for
						engineers. Iterate faster, collaborate better, and build something
						great.
					</p>
				</div>
				<div className="flex items-center justify-center gap-4">
					<UserAuthButton />
				</div>
			</div>

			<div className="absolute inset-0 -z-10 h-full w-full bg-white [background:radial-gradient(125%_125%_at_50%_10%,#fff_40%,#63e_100%)] dark:bg-black dark:[background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)]" />
		</div>
	);
}
