import { Stack } from "expo-router";
import { View } from "react-native";

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      <Stack
        screenOptions={{
          animation: "none",
          contentStyle: { backgroundColor: "white" },
          orientation: "landscape",
        }}
      >
        <Stack.Screen name="index" options={{ headerTitle: "Inicio" }} />
        <Stack.Screen
          name="formatoInsCaja/[id]"
          options={{ headerTitle: "Inspección de caja" }}
        />
      </Stack>
    </View>
  );
}
