import { useRouter } from "expo-router";
import {
	ChevronLeft,
	ChevronRight,
	Mail,
	ShieldCheck,
	Smartphone,
} from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";

interface MenuItemProps {
	icon: React.ElementType;
	label: string;
	onPress?: () => void;
	destructive?: boolean;
}

function MenuItem({
	icon: Icon,
	label,
	onPress,
	destructive = false,
}: MenuItemProps) {
	const text = useColor(destructive ? "red" : "text");
	const muted = useColor("textMuted");

	return (
		<Pressable
			onPress={onPress}
			style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1 }]}
		>
			<View
				style={[
					styles.iconContainer,
					{
						backgroundColor: destructive
							? "rgba(239, 68, 68, 0.1)"
							: "rgba(113, 113, 122, 0.1)",
					},
				]}
			>
				<Icon size={18} color={text} />
			</View>
			<Text style={[styles.menuItemLabel, { color: text }]}>{label}</Text>
			<ChevronRight size={18} color={muted} />
		</Pressable>
	);
}

export default function AccountScreen() {
	const router = useRouter();
	const text = useColor("text");

	return (
		<SafeAreaView edges={["top"]} style={styles.safeArea}>
			<View style={styles.container}>
				<View style={styles.header}>
					<Pressable
						onPress={() => router.back()}
						style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
					>
						<ChevronLeft size={24} color={text} />
					</Pressable>
					<Text style={styles.heading}>Account</Text>
					<View style={{ width: 24 }} />
				</View>

				<ScrollView
					style={styles.scrollView}
					contentContainerStyle={styles.contentContainer}
				>
					<View style={styles.section}>
						<MenuItem
							icon={Mail}
							label="Change Email"
							onPress={() =>
								router.push("/(app)/(setting)/(account)/change-email")
							}
						/>
						<MenuItem
							icon={ShieldCheck}
							label="Change Password"
							onPress={() =>
								router.push("/(app)/(setting)/(account)/change-password")
							}
						/>
						<MenuItem
							icon={Smartphone}
							label="Manage Sessions"
							onPress={() => router.push("/(app)/(setting)/(account)/sessions")}
						/>
					</View>

					<View style={styles.footer}>
						<Button
							variant="destructive"
							size="lg"
							onPress={() =>
								router.push("/(app)/(setting)/(account)/delete-account")
							}
							style={styles.deleteButton}
						>
							<Text style={styles.deleteText}>Delete Account</Text>
						</Button>
					</View>
				</ScrollView>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},
	container: {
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
	scrollView: {
		flex: 1,
	},
	contentContainer: {
		padding: 24,
		gap: 32,
		flexGrow: 1,
	},
	section: {
		gap: 0,
	},
	menuItem: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 12,
	},
	iconContainer: {
		width: 32,
		height: 32,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 12,
	},
	menuItemLabel: {
		flex: 1,
		fontSize: 16,
		fontWeight: "500",
	},
	footer: {
		paddingBottom: 20,
	},
	deleteButton: {
		width: "100%",
	},
	deleteText: {
		fontWeight: "600",
	},
});
