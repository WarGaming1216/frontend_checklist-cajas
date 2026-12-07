import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface SwitchExcepcionProps {
  visible: boolean;
  value: boolean;
  onToggle: () => void;
}

export default function SwitchExcepcion({
  visible,
  value,
  onToggle,
}: SwitchExcepcionProps) {
  // Desplazamiento horizontal del círculo: 0 a la izquierda, 36 a la derecha
  const offsetX = useSharedValue(value ? 36 : 0);

  useEffect(() => {
    offsetX.value = withTiming(value ? 36 : 0, {
      duration: 160,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, offsetX]);

  const thumbAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.value }],
  }));

  if (!visible) return null;

  return (
    <Pressable
      onPress={onToggle}
      style={{
        position: "absolute",
        zIndex: 2,
        top: 10,
        right: 10,
        justifyContent: "center",
      }}
    >
      {/* Track / pista */}
      <View
        style={{
          width: 80,
          height: 40,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: value ? "#15803d" : "#b91c1c",
          backgroundColor: value ? "#22c55e" : "#ef4444",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 10,
        }}
      >
        <Text
          style={{
            color: "#ffffff",
            fontSize: 11,
            fontWeight: "800",
          }}
        >
          SÍ
        </Text>
        <Text
          style={{
            color: "#ffffff",
            fontSize: 11,
            fontWeight: "800",
          }}
        >
          NO
        </Text>
      </View>

      {/* Círculo / thumb animado */}
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 5,
            width: 30,
            height: 30,
            borderRadius: 15,
            borderWidth: 2,
            borderColor: "#ffffff",
            backgroundColor: "#2563eb",
          },
          thumbAnimStyle,
        ]}
      />
    </Pressable>
  );
}
