import { createFileRoute, Outlet } from "@tanstack/react-router";
import { HeaderProvider } from "@/components/layout/header-context";

export const Route = createFileRoute("/(app)")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<>
			<HeaderProvider>
				<Outlet />
			</HeaderProvider>
		</>
	);
}
