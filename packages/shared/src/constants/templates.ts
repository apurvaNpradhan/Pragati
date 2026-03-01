export const TEMPLATE_DEFAULT_VIEWS = {
	software: "board",
	general: "list",
} as const;

export const TEMPLATE_STATUS_SEEDS = {
	software: [
		{ name: "Backlog", colorCode: "#94a3b8", position: "a0" },
		{ name: "Todo", colorCode: "#60a5fa", position: "b0" },
		{ name: "In Progress", colorCode: "#f59e0b", position: "c0" },
		{ name: "In Review", colorCode: "#a78bfa", position: "d0" },
		{ name: "Done", colorCode: "#22c55e", position: "e0" },
	],
	general: [
		{ name: "Todo", colorCode: "#60a5fa", position: "a0" },
		{ name: "In Progress", colorCode: "#f59e0b", position: "b0" },
		{ name: "Done", colorCode: "#22c55e", position: "c0" },
	],
};
