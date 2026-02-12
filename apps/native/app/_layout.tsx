import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import * as NavigationBar from "expo-navigation-bar";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { setBackgroundColorAsync } from "expo-system-ui";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
	configureReanimatedLogger,
	ReanimatedLogLevel,
} from "react-native-reanimated";
import { Spinner } from "@/components/ui/spinner";
import { ToastProvider } from "@/components/ui/toast";
import { useOnboardingStore } from "@/features/onboarding/onboarding-store";
import { useColorScheme } from "@/hooks/useColorScheme";
import { sessionQueryOptions } from "@/lib/auth-client";
import { Colors } from "@/theme/colors";
import { ThemeProvider } from "@/theme/theme-provider";
import { queryClient } from "@/utils/trpc";

configureReanimatedLogger({
	level: ReanimatedLogLevel.warn,
	strict: false,
});

SplashScreen.setOptions({
	duration: 200,
	fade: true,
});

function RootLayoutContent() {
	const colorScheme = useColorScheme() || "dark";
	const { data: session, isPending, isLoading } = useQuery(sessionQueryOptions);

	useEffect(() => {
		if (Platform.OS === "android") {
			NavigationBar.setButtonStyleAsync(
				colorScheme === "dark" ? "light" : "dark",
			);
		}
	}, [colorScheme]);
	useEffect(() => {
		setBackgroundColorAsync(
			colorScheme === "dark" ? Colors.dark.background : Colors.light.background,
		);
	}, [colorScheme]);

	useEffect(() => {
		if (session?.session && !session.user?.onboardingCompleted) {
			useOnboardingStore.setState({
				profileCompleted: false,
				step1Completed: false,
			});
		}
	}, [session]);

	if (isPending || (!session && isLoading)) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
				<Spinner variant="dots" />
			</View>
		);
	}

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<ToastProvider>
				<ThemeProvider>
					<StatusBar
						style={colorScheme === "dark" ? "light" : "dark"}
						animated
					/>
					<Stack screenOptions={{ headerShown: false }}>
						{session?.session ? (
							!session.user?.onboardingCompleted ? (
								<Stack.Screen
									name="(onboarding)"
									options={{ headerShown: false }}
								/>
							) : (
								<Stack.Screen name="(app)" options={{ headerShown: false }} />
							)
						) : (
							<Stack.Screen name="(auth)" options={{ headerShown: false }} />
						)}
						<Stack.Screen name="+not-found" />
					</Stack>
				</ThemeProvider>
			</ToastProvider>
		</GestureHandlerRootView>
	);
}

export default function RootLayout() {
	return (
		<QueryClientProvider client={queryClient}>
			<RootLayoutContent />
		</QueryClientProvider>
	);
}
