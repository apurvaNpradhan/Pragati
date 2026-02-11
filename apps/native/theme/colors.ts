import { Platform } from "react-native";

export const Fonts = Platform.select({
	ios: {
		/** iOS `UIFontDescriptorSystemDesignDefault` */
		sans: "system-ui",
		/** iOS `UIFontDescriptorSystemDesignSerif` */
		serif: "ui-serif",
		/** iOS `UIFontDescriptorSystemDesignRounded` */
		rounded: "ui-rounded",
		/** iOS `UIFontDescriptorSystemDesignMonospaced` */
		mono: "ui-monospace",
	},
	default: {
		sans: "normal",
		serif: "serif",
		rounded: "normal",
		mono: "monospace",
	},
	web: {
		sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
		serif: "Georgia, 'Times New Roman', serif",
		rounded:
			"'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
		mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
	},
});

export const lightColors = {
	// Base colors - Raycast light theme
	background: "#FFFFFF",
	foreground: "#1C1F1D",
	// Card colors
	card: "#F5F5F5",
	cardForeground: "#1C1F1D",
	// Popover colors
	popover: "#FFFFFF",
	popoverForeground: "#1C1F1D",
	// Primary colors - Matcha accent
	primary: "#7FB77E",
	primaryForeground: "#FFFFFF",
	// Secondary colors
	secondary: "#F5F5F5",
	secondaryForeground: "#1C1F1D",
	// Muted colors
	muted: "#F5F5F5",
	mutedForeground: "#6B6F6D",
	// Accent colors - Matcha
	accent: "#7FB77E",
	accentForeground: "#FFFFFF",
	// Destructive colors
	destructive: "#FF6363",
	destructiveForeground: "#FFFFFF",
	// Border and input
	border: "#E5E5E5",
	input: "#F5F5F5",
	ring: "#7FB77E",
	// Text colors
	text: "#1C1F1D",
	textMuted: "#6B6F6D",
	// Legacy support for existing components
	tint: "#7FB77E",
	icon: "#6B6F6D",
	tabIconDefault: "#6B6F6D",
	tabIconSelected: "#7FB77E",
	// Raycast semantic colors with matcha accent
	blue: "#7FB77E", // Using matcha for primary actions
	green: "#7FB77E", // Matcha for success states
	red: "#FF6363",
	orange: "#FF9F5A",
	yellow: "#FFD66B",
	pink: "#FF89B5",
	purple: "#B89EFF",
	teal: "#5AC8C8",
	indigo: "#7F9EFF",
};

export const darkColors = {
	// Base colors - Raycast dark theme
	background: "#1C1F1D",
	foreground: "#FFFFFF",
	// Card colors
	card: "#2B2F2D",
	cardForeground: "#FFFFFF",
	// Popover colors
	popover: "#2B2F2D",
	popoverForeground: "#FFFFFF",
	// Primary colors - Matcha accent
	primary: "#7FB77E",
	primaryForeground: "#1C1F1D",
	// Secondary colors
	secondary: "#2B2F2D",
	secondaryForeground: "#FFFFFF",
	// Muted colors
	muted: "#2B2F2D",
	mutedForeground: "#9B9F9D",
	// Accent colors - Matcha
	accent: "#7FB77E",
	accentForeground: "#1C1F1D",
	// Destructive colors
	destructive: "#FF6B6B",
	destructiveForeground: "#FFFFFF",
	// Border and input
	border: "#3B3F3D",
	input: "#2B2F2D",
	ring: "#7FB77E",
	// Text colors
	text: "#FFFFFF",
	textMuted: "#9B9F9D",
	// Legacy support for existing components
	tint: "#7FB77E",
	icon: "#9B9F9D",
	tabIconDefault: "#9B9F9D",
	tabIconSelected: "#7FB77E",
	// Raycast semantic colors with matcha accent
	blue: "#7FB77E", // Using matcha for primary actions
	green: "#7FB77E", // Matcha for success states
	red: "#FF6B6B",
	orange: "#FFB27A",
	yellow: "#FFE08A",
	pink: "#FFA4C9",
	purple: "#C9B4FF",
	teal: "#70D9D9",
	indigo: "#99B4FF",
};

export const Colors = {
	light: lightColors,
	dark: darkColors,
};
