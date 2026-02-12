import { useRouter } from "expo-router";
import {
	ChevronLeft,
	ChevronRight,
	Lock,
	Palette,
	User,
} from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient } from "@/lib/auth-client";
import { queryClient } from "@/utils/trpc";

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

export default function SettingsScreen() {
	const router = useRouter();
	const text = useColor("text");

	async function handleSignOut() {
		await authClient.signOut();
		await queryClient.invalidateQueries({ queryKey: ["session"] });
		router.replace("/(auth)");
	}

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
						Account
					</Text>
					<MenuItem
						icon={User}
						label="Profile"
						onPress={() => router.push("/(app)/(setting)/personal-information")}
					/>
					<MenuItem
						icon={Lock}
						label="Account"
						onPress={() => router.push("/(app)/(setting)/(account)")}
					/>
				</View>
				<View style={styles.section}>
					<Text variant="caption" style={styles.sectionTitle}>
						Preference
					</Text>
					<MenuItem
						icon={Palette}
						label="Appearance"
						onPress={() => router.push("/(app)/(setting)/appearance")}
					/>
				</View>
				<Button
					variant="destructive"
					size="lg"
					onPress={handleSignOut}
					style={styles.logoutButton}
				>
					<Text style={styles.logoutText}>Log Out</Text>
				</Button>
			</ScrollView>
		</SafeAreaView>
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
		gap: 0,
	},
	sectionTitle: {
		marginLeft: 4,
		letterSpacing: 1,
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
	logoutButton: {
		marginTop: 8,
	},
	logoutText: {
		fontWeight: "600",
	},
});
