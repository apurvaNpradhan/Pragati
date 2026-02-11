import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { sessionQueryOptions } from "@/lib/auth-client";

export default function ChangeEmailScreen() {
	const router = useRouter();
	const text = useColor("text");
	const { data: session } = useQuery(sessionQueryOptions);
	const [email, setEmail] = useState(session?.user?.email || "");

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
					<Text style={styles.heading}>Change Email</Text>
					<View style={{ width: 24 }} />
				</View>

				<View style={styles.content}>
					<View style={styles.inputContainer}>
						<Text variant="caption">Email</Text>
						<Input
							value={email}
							onChangeText={setEmail}
							placeholder="Enter your new email"
							variant="filled"
							keyboardType="email-address"
							autoCapitalize="none"
						/>
					</View>
					<Button style={styles.button}>
						<Text style={styles.buttonText}>Update Email</Text>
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
		gap: 24,
	},
	inputContainer: {
		gap: 4,
	},
	button: {
		marginTop: 8,
	},
	buttonText: {
		fontWeight: "600",
	},
});
