import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useModal } from "@/stores/modal-store";
import { useDeleteProject } from "../hooks/use-projects";

export function DeleteProjectModal({
	project,
}: {
	project: { publicId: string; name: string };
}) {
	const { close } = useModal();
	const deleteProject = useDeleteProject();

	const handleDelete = () => {
		deleteProject.mutate(
			{ publicId: project.publicId },
			{
				onSuccess: () => {
					close();
				},
			},
		);
	};

	return (
		<div className="flex flex-col gap-6 p-1">
			<DialogHeader>
				<div className="flex items-center gap-2 text-destructive">
					<AlertTriangle size={24} />
					<DialogTitle>Delete Project</DialogTitle>
				</div>
				<DialogDescription>
					Are you sure you want to delete{" "}
					<span className="font-semibold">{project.name}</span>? This action
					will move the project to trash.
				</DialogDescription>
			</DialogHeader>

			<DialogFooter className="mt-2 flex flex-col gap-2 sm:flex-row sm:justify-end">
				<Button
					type="button"
					variant="ghost"
					onClick={close}
					disabled={deleteProject.isPending}
				>
					Cancel
				</Button>
				<Button
					type="button"
					variant="destructive"
					onClick={handleDelete}
					disabled={deleteProject.isPending}
				>
					{deleteProject.isPending ? (
						<>
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							Deleting...
						</>
					) : (
						"Delete Project"
					)}
				</Button>
			</DialogFooter>
		</div>
	);
}
