import { GenericSelector } from "@/components/common/selector/generic-selector";
import { useWorkspaceConfig } from "@/features/workspace/hooks/use-workspace";

interface StatusSelectorProps {
	project?: {
		publicId: string;
		projectStatus: {
			id: bigint;
		};
	};
	statuses?: {
		id: bigint;
		name: string;
		colorCode: string;
		color?: string;
	}[];
	selectedStatusId?: bigint;
	onChange?: (statusId: bigint) => void;
	showLabel?: boolean;
	className?: string;
	variant?: "default" | "soft";
	size?: "default" | "sm" | "lg" | "icon" | "icon-xs";
}

export function StatusSelector({
	project,
	statuses: propsStatuses,
	selectedStatusId,
	onChange,
	showLabel = false,
	className,
	variant = "default",
	size = "sm",
}: StatusSelectorProps) {
	const { data: workspace } = useWorkspaceConfig();
	const statuses =
		propsStatuses ??
		(workspace?.projectStatuses || []).map((s) => ({
			...s,
			color: s.colorCode,
		}));

	const handleStatusChange = (statusId: bigint) => {
		if (onChange) {
			onChange(statusId);
		}
	};

	const currentValue = selectedStatusId ?? project?.projectStatus.id;

	return (
		<GenericSelector
			items={statuses}
			value={currentValue}
			onValueChange={handleStatusChange}
			getId={(item) => item.id}
			getLabel={(item) => item.name}
			renderIcon={(item, iconSize) => (
				<div
					className="shrink-0 rounded-full"
					style={{
						backgroundColor: item.colorCode,
						width: (iconSize ?? 16) / 2,
						height: (iconSize ?? 16) / 2,
					}}
				/>
			)}
			showLabel={showLabel}
			placeholder="Status"
			className={className}
			variant={variant}
			size={size}
		/>
	);
}
