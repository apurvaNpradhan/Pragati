import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface SelectorItem<T> {
	id: string;
	name: string;
	value: T;
	icon?: React.ComponentType<{
		className?: string;
		style?: React.CSSProperties;
	}>;
	color?: string;
}

export interface GenericSelectorProps<T, K extends string | number | bigint> {
	items: T[];
	value?: K;
	onValueChange?: (value: K, item: T) => void;

	getId: (item: T) => K;
	getLabel: (item: T) => string;

	renderIcon?: (item: T, size?: number) => React.ReactNode;

	showLabel?: boolean;
	readOnly?: boolean;
	className?: string;
	variant?: "default" | "soft";
	size?: "default" | "sm" | "lg" | "icon" | "icon-xs";
	indexFromZero?: boolean;
	placeholder?: string;
}

export function GenericSelector<T, K extends string | number | bigint>({
	items,
	value,
	onValueChange,
	getId,
	getLabel,
	renderIcon,
	showLabel = true,
	readOnly = false,
	indexFromZero = false,
	className,
	variant = "default",
	size = "sm",
	placeholder = "Select",
}: GenericSelectorProps<T, K>) {
	const id = useId();
	const [open, setOpen] = useState(false);
	const [currentValue, setCurrentValue] = useState<K | undefined>(value);
	const [searchValue, setSearchValue] = useState("");

	useEffect(() => {
		setCurrentValue(value);
	}, [value]);

	const currentItem = items.find((item) => getId(item) === currentValue);

	const handleSelect = (item: T) => {
		const nextValue = getId(item);
		setCurrentValue(nextValue);
		setOpen(false);
		onValueChange?.(nextValue, item);
		setSearchValue("");
	};

	useEffect(() => {
		if (open && searchValue.length > 0) {
			const num = Number.parseInt(searchValue, 10);
			if (!Number.isNaN(num)) {
				const targetIndex = indexFromZero ? num : num - 1;
				if (targetIndex >= 0 && targetIndex < items.length) {
					const displayNumber = indexFromZero ? targetIndex : targetIndex + 1;
					if (searchValue === displayNumber.toString()) {
						handleSelect(items[targetIndex]);
					}
				}
			}
		}
	}, [searchValue, items, open, indexFromZero, handleSelect]);
	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Button
						id={id}
						variant="ghost"
						size={size}
						role="combobox"
						aria-expanded={open}
						className={cn(
							"flex items-center hover:bg-muted/50",
							!currentItem && "text-muted-foreground",
							variant === "soft" && currentItem && "border-transparent",
							className,
						)}
						style={
							variant === "soft" &&
							currentItem &&
							typeof currentItem === "object" &&
							"color" in currentItem
								? {
										backgroundColor: `${(currentItem as { color: string }).color}10`,
										color: (currentItem as { color: string }).color,
									}
								: undefined
						}
						disabled={readOnly}
					>
						{currentItem ? (
							<div className="flex items-center gap-2">
								{renderIcon?.(currentItem, size === "default" ? 18 : 14)}
								{showLabel && (
									<span className="truncate font-semibold text-xs">
										{getLabel(currentItem)}
									</span>
								)}
							</div>
						) : (
							<span className="text-xs">{placeholder}</span>
						)}
					</Button>
				}
			/>

			<PopoverContent className="w-[200px] p-0" align="start">
				<Command shouldFilter={true}>
					<CommandInput
						placeholder={`Search ${placeholder.toLowerCase()}...`}
						value={searchValue}
						onValueChange={setSearchValue}
					/>
					<CommandList>
						<CommandEmpty>No results found.</CommandEmpty>
						<CommandGroup>
							{items.map((item, index) => {
								const itemId = getId(item);
								const label = getLabel(item);
								const searchString = `${indexFromZero ? index : index + 1} ${label}`;
								return (
									<CommandItem
										key={String(itemId)}
										value={searchString}
										onSelect={() => handleSelect(item)}
										className="cursor-pointer"
										data-checked={currentValue === itemId}
									>
										{renderIcon?.(item, 16)}
										<span className="flex-1 text-xs">{label}</span>
										<span className="text-[10px] text-muted-foreground">
											{indexFromZero ? index : index + 1}
										</span>
									</CommandItem>
								);
							})}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
