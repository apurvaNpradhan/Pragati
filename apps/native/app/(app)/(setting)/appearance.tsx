import { router } from "expo-router";
import { Check, ChevronLeft, Monitor, Moon, Sun } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomSheet, useBottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { useModeToggle } from "@/hooks/useModeToggle";

const THEME_OPTIONS = [
	{ value: "light", label: "Light", icon: Sun },
	{ value: "dark", label: "Dark", icon: Moon },
	{ value: "system", label: "System", icon: Monitor },
] as const;

export default function ThemeScreen() {
	const { setMode, currentMode } = useModeToggle();
	const text = useColor("text");
	const primary = useColor("primary");
	const { isVisible, open, close } = useBottomSheet();
	const currentOption =
		THEME_OPTIONS.find((opt) => opt.value === currentMode) || THEME_OPTIONS[2];

	return (
		<SafeAreaView edges={["top"]} style={styles.safeArea}>
			<View style={styles.header}>
				<Pressable
					onPress={() => router.back()}
					style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
				>
					<ChevronLeft size={24} color={text} />
				</Pressable>
				<Text style={styles.heading}>Settings</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView
				style={styles.container}
				contentContainerStyle={styles.contentContainer}
			>
				<View style={styles.section}>
					<Text variant="caption" style={styles.sectionTitle}>
						Preferences
					</Text>
					<Card>
						<CardContent style={styles.cardContent}>
							<View style={styles.textContainer}>
								<Text variant="body" style={styles.boldText}>
									Theme
								</Text>
								<Text variant="caption">Choose your preferred theme</Text>
							</View>
							<Button
								variant="outline"
								onPress={open}
								size="sm"
								style={styles.themeButton}
							>
								<currentOption.icon size={18} color={primary} />
								<Text style={styles.mediumText}>{currentOption.label}</Text>
							</Button>
						</CardContent>
					</Card>
				</View>

				<View style={styles.section}>
					<Text variant="caption" style={styles.sectionTitle}>
						App Theme
					</Text>
					<Card>
						<CardContent style={styles.appThemeCardContent}>
							{[
								"background",
								"foreground",
								"card",
								"cardForeground",
								"popover",
								"popoverForeground",
								"primary",
								"primaryForeground",
								"secondary",
								"secondaryForeground",
								"muted",
								"mutedForeground",
								"accent",
								"accentForeground",
								"destructive",
								"destructiveForeground",
								"border",
								"input",
								"text",
								"textMuted",
								"red",
								"orange",
								"yellow",
								"green",
								"blue",
								"teal",
								"pink",
								"purple",
								"indigo",
							].map((colorKey) => (
								<ColorRow key={colorKey} colorKey={colorKey} />
							))}
						</CardContent>
					</Card>
				</View>

				<BottomSheet
					isVisible={isVisible}
					onClose={close}
					title="Theme Settings"
					snapPoints={[0.4, 0.7]}
				>
					<View style={styles.bottomSheetContent}>
						{THEME_OPTIONS.map((option) => {
							const isSelected = currentMode === option.value;
							return (
								<Pressable
									key={option.value}
									onPress={() => setMode(option.value)}
									style={({ pressed }) => [
										styles.optionPressable,
										{
											backgroundColor: isSelected
												? `${primary}15`
												: pressed
													? "rgba(113, 113, 122, 0.05)"
													: "transparent",
										},
									]}
								>
									<option.icon size={18} color={isSelected ? primary : text} />
									<Text
										style={[
											styles.optionText,
											{
												fontWeight: isSelected ? "600" : "400",
												color: isSelected ? primary : text,
											},
										]}
									>
										{option.label}
									</Text>
									{isSelected && (
										<Check size={16} color={primary} strokeWidth={3} />
									)}
								</Pressable>
							);
						})}
					</View>
				</BottomSheet>
			</ScrollView>
		</SafeAreaView>
	);
}
function ColorRow({ colorKey }: { colorKey: string }) {
	// @ts-expect-error
	const colorValue = useColor(colorKey);
	const border = useColor("border");

	return (
		<View style={styles.colorRow}>
			<View style={styles.colorInfo}>
				<View
					style={[
						styles.colorSwatch,
						{
							backgroundColor: colorValue,
							borderColor: border,
						},
					]}
				/>
				<Text variant="body" style={styles.colorName}>
					{colorKey}
				</Text>
			</View>
			<Text variant="caption" style={styles.colorHex}>
				{colorValue}
			</Text>
		</View>
	);
}
const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 12,
	},
	heading: {
		fontSize: 20,
		fontWeight: "bold",
	},

	container: {
		flex: 1,
	},
	contentContainer: {
		padding: 24,
		gap: 24,
	},
	section: {
		gap: 8,
	},
	sectionTitle: {
		marginLeft: 4,
		letterSpacing: 1,
	},
	cardContent: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	textContainer: {
		flex: 1,
	},
	boldText: {
		fontWeight: "600",
	},
	mediumText: {
		fontWeight: "500",
	},
	themeButton: {
		paddingHorizontal: 12,
	},
	appThemeCardContent: {
		gap: 12,
	},
	bottomSheetContent: {
		gap: 2,
	},
	optionPressable: {
		flexDirection: "row",
		alignItems: "center",
		padding: 10,
		borderRadius: 8,
		gap: 10,
	},
	optionText: {
		flex: 1,
	},
	colorRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 4,
	},
	colorInfo: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
	},
	colorSwatch: {
		width: 24,
		height: 24,
		borderRadius: 6,
		borderWidth: 1,
	},
	colorName: {
		fontSize: 14,
	},
	colorHex: {
		fontFamily: "monospace",
		fontSize: 12,
		opacity: 0.7,
	},
});
