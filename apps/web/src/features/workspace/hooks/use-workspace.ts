import * as reactQuery from "@tanstack/react-query";
import { trpc } from "@/utils/trpc";
export const useWorkspaceConfig = () => {
	return reactQuery.useQuery(trpc.workspace.getWorkspaceConfig.queryOptions());
};
