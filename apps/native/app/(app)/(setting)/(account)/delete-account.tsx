import { useRouter } from "expo-router";
import { AlertTriangle, ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";

export default function DeleteAccountScreen() {
	const router = useRouter();
	const text = useColor("text");
	const red = useColor("red");
	const [confirmText, setConfirmText] = useState("");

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
					<Text style={styles.heading}>Delete Account</Text>
					<View style={{ width: 24 }} />
				</View>

				<View style={styles.content}>
					<View style={styles.warningContainer}>
						<AlertTriangle size={32} color={red} />
						<Text style={styles.warningTitle}>This action is permanent</Text>
						<Text style={styles.warningDescription}>
							Deleting your account will remove all your data. This cannot be
							undone.
						</Text>
					</View>

					<Input
						value={confirmText}
						onChangeText={setConfirmText}
						placeholder='Type "DELETE" to confirm'
						variant="filled"
						autoCapitalize="characters"
					/>

					<Button
						variant="destructive"
						style={styles.button}
						disabled={confirmText !== ""}
					>
						<Text style={styles.buttonText}>Permanently Delete Account</Text>
					</Button>
				</View>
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
	content: {
		padding: 24,
		gap: 32,
	},
	warningContainer: {
		alignItems: "center",
		gap: 12,
	},
	warningTitle: {
		fontSize: 18,
		fontWeight: "bold",
		textAlign: "center",
	},
	warningDescription: {
		fontSize: 14,
		opacity: 0.7,
		textAlign: "center",
		paddingHorizontal: 20,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
	},
});
