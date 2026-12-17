import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import globalSt from "../styles/styles";

export default function Spinner() {
  const rotacion = useSharedValue(0);

  useEffect(() => {
    rotacion.value = withRepeat(
      withTiming(360, {
        duration: 800,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [rotacion]);

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotacion.value}deg` }],
  }));

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "rgba(0, 0, 0, 0.38)",
        zIndex: 3,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 48, color: "#fff", marginBottom: 16 }}>
        Procesando...
      </Text>
      <View style={globalSt.wrapper}>
        <Animated.View style={[globalSt.spinner, estiloAnimado]} />
      </View>
    </View>
  );
}
