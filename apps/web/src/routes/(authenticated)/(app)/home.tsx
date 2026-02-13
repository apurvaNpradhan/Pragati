import { createFileRoute } from "@tanstack/react-router";
import { TeleportHeader } from "@/components/layout/header-context";
import MainLayout from "@/components/layout/main-layout";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { VideoUploadDemo } from "@/features/videos/components/video-upload-demo";

export const Route = createFileRoute("/(authenticated)/(app)/home")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<MainLayout>
			<TeleportHeader>
				<Header />
			</TeleportHeader>
			<VideoUploadDemo />
		</MainLayout>
	);
}

function Header() {
	return (
		<div className="flex w-full flex-row items-center">
			<div className="flex flex-row items-center gap-2">
				<SidebarTrigger />
				<span className="font-semibold">Home</span>
			</div>
		</div>
	);
}
