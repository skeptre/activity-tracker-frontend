import { registerRootComponent } from "expo";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { useFonts, Unbounded_500Medium, Unbounded_700Bold } from "@expo-google-fonts/unbounded";
import {
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
} from "@expo-google-fonts/instrument-sans";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider as NavigationThemeProvider, DarkTheme } from "@react-navigation/native";
import AppNavigator from "./app/navigation/AppNavigator";
import { ThemeProvider } from "./app/providers/ThemeProvider";
import { AuthProvider } from "./app/features/auth/providers/AuthProvider";
import { StepCounterProvider } from "./app/providers/StepCounterProvider";
import Loader from "./app/components/Loader";
import theme from "./app/constants/theme";

// The 2026 redesign is dark-first, so navigation always uses a tuned dark theme.
const navTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.card,
        text: theme.colors.text,
        border: theme.colors.border,
    },
};

function App() {
    const [fontsLoaded] = useFonts({
        Unbounded_500Medium,
        Unbounded_700Bold,
        InstrumentSans_400Regular,
        InstrumentSans_500Medium,
        InstrumentSans_600SemiBold,
        InstrumentSans_700Bold,
    });

    if (!fontsLoaded) return <Loader />;

    return (
        <ThemeProvider>
            <AuthProvider>
            <StepCounterProvider>
                <SafeAreaProvider>
                    <StatusBar style="light" />
                    <NavigationThemeProvider value={navTheme}>
                        <AppNavigator />
                    </NavigationThemeProvider>
                </SafeAreaProvider>
            </StepCounterProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

registerRootComponent(App);

export default App;
