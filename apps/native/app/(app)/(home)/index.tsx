import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";

export default function HomeScreen() {
	return (
		<SafeAreaView
			style={{
				flex: 1,
			}}
			edges={["top"]}
		>
			<View style={styles.container}>
				<Text style={styles.heading}>Home</Text>
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingHorizontal: 16,
	},
	heading: {
		fontSize: 24,
		fontWeight: "bold",
	},
});
