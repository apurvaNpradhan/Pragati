import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { trpc } from "@/utils/trpc";

export const Route = createFileRoute(
	"/(authenticated)/(app)/$slug/projects/$id/tasks",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { id } = Route.useParams();
	const { data } = useQuery(
		trpc.project.getById.queryOptions({ publicId: id }),
	);
	return (
		<div className="p-4">
			<h1 className="font-bold text-2xl">{data?.name}</h1>
			<div>{JSON.stringify(data)}</div>
			<ul>
				{data?.taskStatuses.map((status) => (
					<li key={status.id}>{status.name}</li>
				))}
			</ul>
		</div>
	);
}
