import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { trpc } from "@/utils/trpc";

export const Route = createFileRoute("/(public)/")({
	component: HomeComponent,
});

function HomeComponent() {
	return (
		<div>
			<h1>Landing Page</h1>
		</div>
	);
}
