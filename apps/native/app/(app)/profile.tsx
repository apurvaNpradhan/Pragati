import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { Settings } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { UserMenu } from "@/features/auth/components/user-menu";
import { useColor } from "@/hooks/useColor";
import { sessionQueryOptions } from "@/lib/auth-client";

export default function ProfileScreen() {
	const { data: session } = useQuery(sessionQueryOptions);
	const router = useRouter();
	const text = useColor("text");

	return (
		<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
			<View style={styles.container}>
				<View style={styles.headingContainer}>
					<Text style={styles.heading}>Profile</Text>
					<Pressable
						onPress={() => router.push("/(app)/(setting)")}
						style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
					>
						<Settings size={22} color={text} />
					</Pressable>
				</View>
				<UserMenu user={session?.user || null} />
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingHorizontal: 16,
		gap: 16,
	},
	headingContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	heading: {
		fontSize: 24,
		fontWeight: "bold",
	},
});
