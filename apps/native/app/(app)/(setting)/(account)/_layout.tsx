import { Stack } from "expo-router";

export default function HomeLayout() {
	return (
		<Stack>
			<Stack.Screen
				name="index"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="change-password"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="change-email"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="delete-account"
				options={{
					headerShown: false,
				}}
			/>
			<Stack.Screen
				name="sessions"
				options={{
					headerShown: false,
				}}
			/>
		</Stack>
	);
}
