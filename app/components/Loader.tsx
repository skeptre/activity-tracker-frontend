import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import theme from "../constants/theme";

interface LoaderProps {
    size?: "small" | "large";
    color?: string;
}

const Loader: React.FC<LoaderProps> = ({ size = "large", color = theme.colors.primary }) => (
    <View style={styles.container}>
        <ActivityIndicator size={size} color={color} />
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: theme.colors.background,
    },
});

export default Loader;
