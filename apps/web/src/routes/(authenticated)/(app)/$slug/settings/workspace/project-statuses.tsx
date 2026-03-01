import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import SettingLayout from "@/components/layout/setting-layout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemSeparator,
	ItemTitle,
} from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import { trpc } from "@/utils/trpc";

export const Route = createFileRoute(
	"/(authenticated)/(app)/$slug/settings/workspace/project-statuses",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<SettingLayout>
			<div className="mx-auto mt-15 flex max-w-4xl flex-col gap-7 p-6">
				<span className="font-bold text-3xl">Project Statuses</span>
				<ProjectStatuses />
			</div>
		</SettingLayout>
	);
}

export function ProjectStatuses() {
	const { data, isPending } = useQuery(
		trpc.projectStatus.getAll.queryOptions(),
	);

	if (isPending) {
		return <Spinner additive="replace" />;
	}

	if (!data?.length) {
		return (
			<div className="text-muted-foreground text-sm">No statuses found.</div>
		);
	}

	return (
		<ItemGroup>
			{data.map((item, i) => (
				<>
					<Item
						key={item.publicId}
						className="items-center px-2 py-1 hover:cursor-pointer hover:bg-accent"
					>
						<ItemMedia>
							<span
								className="size-3 rounded-full"
								style={{ backgroundColor: item.colorCode }}
							/>
						</ItemMedia>

						<ItemContent>
							<ItemTitle>{item.name}</ItemTitle>
						</ItemContent>

						<ItemActions className="text-muted-foreground">0</ItemActions>
					</Item>
				</>
			))}
		</ItemGroup>
	);
}
