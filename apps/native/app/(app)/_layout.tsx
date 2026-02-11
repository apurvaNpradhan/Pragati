import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useColor } from "@/hooks/useColor";

export default function TabsLayout() {
	const primary = useColor("primary");
	const border = useColor("border");
	const background = useColor("background");

	return (
		<Tabs
			screenOptions={{
				headerShown: false,

				tabBarActiveTintColor: primary,

				tabBarStyle: {
					backgroundColor: background,

					borderTopColor: border,
					borderTopWidth: 0.5,

					elevation: 0,
				},

				tabBarLabelStyle: {
					fontSize: 12,
					fontWeight: "600",
				},
			}}
		>
			<Tabs.Screen
				name="(home)"
				options={{
					title: "Home",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="home" size={size} color={color} />
					),
				}}
			/>

			<Tabs.Screen
				name="profile"
				options={{
					title: "Profile",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="person" size={size} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="(setting)"
				options={{
					href: null,
					title: "Settings",
					tabBarIcon: ({ color, size }) => (
						<Ionicons name="settings" size={size} color={color} />
					),
				}}
			/>
		</Tabs>
	);
}
