import type { AppRouter } from "@pragati/api/routers/index";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import { trpc } from "@/utils/trpc";

export type RouterOutputs = inferRouterOutputs<AppRouter>;

export const useProjects = () => {
	return useQuery(trpc.project.getAll.queryOptions());
};

export const useProject = ({ publicId }: { publicId: string }) => {
	return useQuery(trpc.project.getOverview.queryOptions({ publicId }));
};

export const useCreateProject = () => {
	const queryClient = useQueryClient();
	return useMutation(
		trpc.project.create.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries(trpc.project.getAll.queryFilter());
			},
		}),
	);
};

export const useUpdateProject = () => {
	const queryClient = useQueryClient();
	const mutation = useMutation(
		trpc.project.update.mutationOptions({
			onSuccess: (data) => {
				queryClient.invalidateQueries(trpc.project.getAll.queryFilter());
				if (data?.publicId) {
					queryClient.invalidateQueries(
						trpc.project.getOverview.queryFilter({ publicId: data.publicId }),
					);
				}
			},
		}),
	);

	return {
		...mutation,
		mutate: (args: { projectPublicId: string; [key: string]: unknown }) => {
			const { projectPublicId, ...data } = args;
			return mutation.mutate({
				publicId: projectPublicId,
				data,
			});
		},
	};
};

export const useDeleteProject = () => {
	const queryClient = useQueryClient();
	return useMutation(
		trpc.project.delete.mutationOptions({
			onSuccess: () => {
				queryClient.invalidateQueries(trpc.project.getAll.queryFilter());
			},
		}),
	);
};

export const useProjectStatuses = () => {
	return useQuery(trpc.projectStatus.getAll.queryOptions());
};
