import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollView } from "@/components/ui/scroll-view";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";

export default function ChangePasswordScreen() {
	const router = useRouter();
	const text = useColor("text");
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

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
					<Text style={styles.heading}>Change Password</Text>
					<View style={{ width: 24 }} />
				</View>

				<ScrollView
					style={styles.scrollView}
					contentContainerStyle={styles.content}
				>
					<View style={styles.inputContainer}>
						<Text variant="caption">Current Password</Text>
						<Input
							value={currentPassword}
							onChangeText={setCurrentPassword}
							placeholder="Current password"
							variant="filled"
							secureTextEntry
						/>
					</View>
					<View style={styles.inputContainer}>
						<Text variant="caption">New Password</Text>
						<Input
							value={newPassword}
							onChangeText={setNewPassword}
							placeholder="New password"
							variant="filled"
							secureTextEntry
						/>
					</View>
					<Button style={styles.button}>
						<Text style={styles.buttonText}>Update Password</Text>
					</Button>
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
	inputContainer: {
		gap: 4,
	},
	content: {
		padding: 24,
		gap: 24,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
	},
});
