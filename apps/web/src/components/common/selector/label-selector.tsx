import type { ContentType } from "@pragati/db/schema/label";
import { Check, Plus, Tag } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
	Tags,
	TagsContent,
	TagsEmpty,
	TagsGroup,
	TagsInput,
	TagsItem,
	TagsList,
	TagsTrigger,
} from "@/components/ui/tag";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Label {
	id: bigint;
	name: string;
	colorCode: string;
}

interface LabelSelectorProps {
	labels: Label[];
	value: bigint[];
	onChange: (ids: bigint[]) => void;
	className?: string;
	onCreateLabel?: (
		name: string,
		colorCode: string,
		contentType: ContentType,
	) => void;
	placeholder?: string;
	variant?: "default" | "inline";
	size?: "default" | "sm" | "lg" | "icon" | "icon-xs";
}

const LabelSelector = ({
	labels = [],
	value = [],
	onCreateLabel,
	className,
	onChange,
	placeholder = "Search or create labels...",
	variant = "default",
}: LabelSelectorProps) => {
	const [newTag, setNewTag] = React.useState("");

	const selectedLabels = React.useMemo(() => {
		return value
			.map((id) => labels.find((l) => l.id === id))
			.filter((l): l is Label => !!l);
	}, [value, labels]);

	const handleSelect = (labelId: bigint) => {
		const isSelected = value.includes(labelId);
		if (isSelected) {
			onChange(value.filter((id) => id !== labelId));
		} else {
			onChange([...value, labelId]);
		}
	};
	function generateRandomHex() {
		return (
			"#" +
			Math.floor(Math.random() * 16777215)
				.toString(16)
				.padStart(6, "0")
		);
	}
	const handleCreateLabel = (e: React.MouseEvent) => {
		e.preventDefault();
		if (newTag.trim() && onCreateLabel) {
			onCreateLabel(newTag.trim(), generateRandomHex(), "project");
			setNewTag("");
		}
	};

	return (
		<Tags className={cn(className, "w-fit")}>
			<div className={cn("flex flex-wrap items-center gap-2", className)}>
				{variant === "inline" ? (
					<>
						{selectedLabels.map((label) => (
							<TagsTrigger key={label.id}>
								<Badge
									variant="secondary"
									className="gap-2 px-2 py-1 font-normal"
									style={{
										backgroundColor: `${label.colorCode}15`,
										color: label.colorCode,
										borderColor: `${label.colorCode}30`,
									}}
								>
									<div
										className="size-1.5 rounded-full"
										style={{ backgroundColor: label.colorCode }}
									/>
									{label.name}
								</Badge>
							</TagsTrigger>
						))}
						<TagsTrigger>
							<div className="flex size-7 items-center justify-center rounded-md bg-muted/50 text-muted-foreground transition-colors hover:bg-muted">
								<Plus size={16} />
							</div>
						</TagsTrigger>
					</>
				) : (
					<TagsTrigger>
						<Tooltip>
							<TooltipTrigger>
								<div className="flex items-center gap-2">
									{selectedLabels.length === 0 ? (
										<div className="flex flex-row items-center gap-2 text-xs">
											<Tag size={14} /> <span>Labels</span>
										</div>
									) : selectedLabels.length === 1 ? (
										<div className="flex items-center gap-1.5 overflow-hidden">
											<div
												className="size-2 shrink-0 rounded-full"
												style={{ backgroundColor: selectedLabels[0].colorCode }}
											/>
											<span className="truncate font-semibold text-[11px]">
												{selectedLabels[0].name}
											</span>
										</div>
									) : (
										<div className="flex items-center gap-2">
											<div className="flex items-center -space-x-1.5">
												{selectedLabels.slice(0, 3).map((label) => (
													<div
														key={label.id}
														className="size-3.5 rounded-full border-2 border-background shadow-xs ring-1 ring-border/10"
														style={{ backgroundColor: label.colorCode }}
													/>
												))}
												{selectedLabels.length > 3 && (
													<div className="flex size-3.5 items-center justify-center rounded-full border-2 border-background bg-muted font-bold text-[8px] ring-1 ring-border/10">
														+{selectedLabels.length - 3}
													</div>
												)}
											</div>
											<span className="font-semibold text-[11px] leading-none">
												{selectedLabels.length}
											</span>
										</div>
									)}
								</div>
							</TooltipTrigger>
							{selectedLabels.length > 0 && (
								<TooltipContent className="flex flex-col gap-1.5 border-border/50 bg-popover p-2 text-popover-foreground shadow-xl">
									{selectedLabels.map((l) => (
										<div
											className="flex flex-row items-center gap-2 font-medium text-[11px]"
											key={l.id}
										>
											<div
												className="h-1.5 w-1.5 rounded-full"
												style={{ backgroundColor: l.colorCode }}
											/>
											{l.name}
										</div>
									))}
								</TooltipContent>
							)}
						</Tooltip>
					</TagsTrigger>
				)}
			</div>
			<TagsContent
				align="start"
				style={{ width: "auto" }}
				className="min-w-[220px] overflow-hidden rounded-xl border-border/50 shadow-2xl ring-1 ring-black/5"
			>
				<TagsInput
					onValueChange={(value) => setNewTag(value)}
					value={newTag}
					placeholder={placeholder}
					className="h-9 border-none text-xs focus:ring-0"
				/>
				<TagsList className="no-scrollbar max-h-64 overflow-y-auto p-1">
					<TagsEmpty>
						{newTag.trim() ? (
							<button
								className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 font-medium text-xs transition-colors hover:bg-muted/80"
								onClick={handleCreateLabel}
								type="button"
							>
								<Plus className="text-primary" size={14} />
								<span>Create "{newTag}"</span>
							</button>
						) : (
							<div className="px-3 py-4 text-center text-muted-foreground text-xs">
								No labels found.
							</div>
						)}
					</TagsEmpty>
					<TagsGroup className="p-0">
						{labels.map((label) => {
							const isSelected = value.includes(label.id);
							return (
								<TagsItem
									key={label.id}
									onSelect={() => handleSelect(label.id)}
									value={label.id.toString()}
									className="flex cursor-pointer items-center rounded-md px-2 py-1.5 transition-all data-selected:bg-muted/80"
								>
									<div className="flex w-full items-center gap-3">
										<div
											className={cn(
												"flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-all",
												isSelected
													? "border-primary bg-primary text-primary-foreground shadow-sm"
													: "bg-background hover:border-primary/50",
											)}
										>
											{isSelected && <Check size={10} strokeWidth={4} />}
										</div>
										<div className="flex items-center gap-2">
											<div
												className="size-1.5 rounded-full"
												style={{ backgroundColor: label.colorCode }}
											/>
											<span className="font-medium text-xs">{label.name}</span>
										</div>
									</div>
								</TagsItem>
							);
						})}
					</TagsGroup>
				</TagsList>
			</TagsContent>
		</Tags>
	);
};

export { LabelSelector };
