import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Stack } from "expo-router";
import { useColorScheme } from "react-native";
import { useColor } from "@/hooks/useColor";

export default function SettingsLayout() {
	const theme = useColorScheme();
	const text = useColor("text");
	const background = useColor("background");

	return (
		<Stack
			screenOptions={{
				presentation: "modal",
				animation: "fade",
				headerShown: false,
			}}
		>
			<Stack.Screen
				name="index"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="personal-information"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="(account)"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="appearance"
				options={{
					headerShown: false,
				}}
			/>
		</Stack>
	);
}
