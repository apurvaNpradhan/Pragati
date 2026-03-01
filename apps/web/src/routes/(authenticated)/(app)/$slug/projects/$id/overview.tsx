import { createFileRoute } from "@tanstack/react-router";
import { ProjectOverview } from "@/features/project/components/project-overview";

export const Route = createFileRoute(
	"/(authenticated)/(app)/$slug/projects/$id/overview",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { id } = Route.useParams();
	return <ProjectOverview publicId={id} />;
}
