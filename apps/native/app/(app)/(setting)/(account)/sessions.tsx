import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
	ChevronLeft,
	Monitor,
	MoreVertical,
	Smartphone,
	Trash2,
} from "lucide-react-native";
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useActionSheet } from "@/components/ui/action-sheet";
import { Text } from "@/components/ui/text";
import { useToast } from "@/components/ui/toast";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { authClient, sessionQueryOptions } from "@/lib/auth-client";

export default function SessionsScreen() {
	const router = useRouter();
	const { toast } = useToast();
	const text = useColor("text");
	const muted = useColor("textMuted");
	const borderColor = useColor("border");
	const { show, ActionSheet: ActionSheetComponent } = useActionSheet();

	const { data: currentSessionData } = useQuery(sessionQueryOptions);
	const currentSessionToken = (currentSessionData as any)?.session?.token;

	const { data, isLoading, refetch } = useQuery({
		queryKey: ["sessions", currentSessionToken],
		queryFn: async () => {
			const res = await authClient.listSessions();
			if (res.error) throw res.error;
			return res.data.map((s: any) => ({
				...s,
				isCurrent: s.token === currentSessionToken,
			}));
		},
		enabled: !!currentSessionData,
	});

	const handleRevokeSession = async (token: string) => {
		try {
			await authClient.revokeSession({
				token,
			});
			toast({
				title: "Success",
				description: "Session revoked successfully.",
				variant: "success",
			});
			refetch();
		} catch {
			toast({
				title: "Error",
				description: "Failed to revoke session.",
				variant: "error",
			});
		}
	};

	const showActions = (session: any) => {
		show({
			title: "Manage Session",
			message: `${session.userAgent || "Unknown Device"}`,
			options: [
				{
					title: "Revoke Session",
					onPress: () => handleRevokeSession(session.token),
					destructive: true,
					icon: (
						<View style={{ paddingRight: 8 }}>
							<Trash2 size={20} color="red" />
						</View>
					),
				},
			],
		});
	};

	const renderSessionItem = ({ item: session }: { item: any }) => {
		const Icon = session.deviceType === "mobile" ? Smartphone : Monitor;

		return (
			<View style={[styles.sessionItem, { borderBottomColor: borderColor }]}>
				<View style={styles.sessionIcon}>
					<Icon size={24} color={text} />
				</View>
				<View style={styles.sessionInfo}>
					<View style={styles.sessionHeader}>
						<Text style={styles.deviceName} numberOfLines={1}>
							{session.userAgent || "Unknown Device"}
						</Text>
						{session.isCurrent && (
							<View style={styles.currentBadge}>
								<Text style={styles.currentBadgeText}>Current</Text>
							</View>
						)}
					</View>
					<Text style={styles.sessionMeta}>
						{session.ipAddress} •{" "}
						{new Date(session.createdAt).toLocaleDateString()}
					</Text>
				</View>
				{!session.isCurrent && (
					<Pressable
						onPress={() => showActions(session)}
						style={({ pressed }) => ({
							opacity: pressed ? 0.7 : 1,
							padding: 8,
						})}
					>
						<MoreVertical size={20} color={muted} />
					</Pressable>
				)}
			</View>
		);
	};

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
					<Text style={styles.heading}>Active Sessions</Text>
					<View style={{ width: 24 }} />
				</View>

				{isLoading ? (
					<View style={styles.loadingContainer}>
						<ActivityIndicator size="large" color={text} />
					</View>
				) : (
					<FlatList
						data={data}
						keyExtractor={(item) => item.id}
						renderItem={renderSessionItem}
						contentContainerStyle={styles.listContent}
						ListEmptyComponent={
							<View style={styles.emptyContainer}>
								<Text style={{ color: muted }}>No active sessions found.</Text>
							</View>
						}
					/>
				)}
			</View>
			{ActionSheetComponent}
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
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
	listContent: {
		padding: 16,
	},
	sessionItem: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 16,
		borderBottomWidth: StyleSheet.hairlineWidth,
	},
	sessionIcon: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: "rgba(113, 113, 122, 0.1)",
		alignItems: "center",
		justifyContent: "center",
		marginRight: 16,
	},
	sessionInfo: {
		flex: 1,
	},
	sessionHeader: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 4,
	},
	deviceName: {
		fontSize: 16,
		fontWeight: "600",
		marginRight: 8,
		flexShrink: 1,
	},
	sessionMeta: {
		fontSize: 14,
		color: "#666",
	},
	currentBadge: {
		backgroundColor: "rgba(34, 197, 94, 0.1)",
		paddingHorizontal: 8,
		paddingVertical: 2,
		borderRadius: 4,
	},
	currentBadgeText: {
		color: "#22c55e",
		fontSize: 10,
		fontWeight: "700",
		textTransform: "uppercase",
	},
	emptyContainer: {
		padding: 40,
		alignItems: "center",
	},
});
