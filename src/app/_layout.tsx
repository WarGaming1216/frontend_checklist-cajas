import { router, Stack } from "expo-router";
import { Image, Pressable, View } from "react-native";

export default function RootLayout() {
  const ZIN_URL =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYh5jkx3IY-LwJo2WbMPD2Ci_lmF0NsHnFTekVoraIbg&s=10";
  const F53_URL = "@/images/Fletes.jpeg";

  return (
    <View style={{ flex: 1, backgroundColor: "white" }}>
      <Stack
        screenOptions={{
          animation: "none",
          contentStyle: { backgroundColor: "white" },
          orientation: "landscape",
          headerLeft: () => (
            <Pressable
              style={{
                marginLeft: 70,
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={() => {
                router.replace("/");
              }}
            >
              <Image
                source={{ uri: ZIN_URL }}
                resizeMode="contain"
                style={{
                  height: 60,
                  width: 250,
                }}
              />
            </Pressable>
          ),
          headerRight: () => (
            <View
              style={{
                marginRight: 70,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Image
                source={require(F53_URL)}
                style={{ width: 70, height: "100%" }}
              />
            </View>
          ),
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            // headerTitle: "Inicio",
            headerTitle: "",
          }}
        />
        <Stack.Screen
          name="login"
          options={{
            // headerTitle: "Iniciar sesión",
            headerTitle: "",
          }}
        />
        ;
        <Stack.Screen
          name="formatoInsCaja/caja"
          options={{
            // headerTitle: "Inspección de caja",
            headerTitle: "",
          }}
        />
        <Stack.Screen
          name="formatoInsCaja/historico"
          options={{
            // headerTitle: "Histórico de cajas",
            headerTitle: "",
          }}
        />
        <Stack.Screen
          name="reportes/bitacora"
          options={{
            // headerTitle: "Bitácora",
            headerTitle: "",
          }}
        />
        <Stack.Screen
          name="reportes/dashboard"
          options={{
            // headerTitle: "Dashboard",
            headerTitle: "",
          }}
        />
      </Stack>
    </View>
  );
}
