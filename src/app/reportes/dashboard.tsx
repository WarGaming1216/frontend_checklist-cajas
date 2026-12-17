import globalSt from "@/styles/styles";
import { router } from "expo-router";
import { ComponentRef, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function Dashboard() {
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const hacerScrollAlFinal = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const hacerScrollAlInicio = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <ScrollView
        ref={scrollViewRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={globalSt.botonInicio}>
          <Pressable
            style={globalSt.menuButton}
            onPress={() => {
              router.replace("/");
            }}
          >
            <Text style={globalSt.buttonTitle}>Inicio</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
