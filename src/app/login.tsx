import globalSt from "@/styles/styles";
import { Pressable, Text, TextInput, View } from "react-native";

export default function Login() {
  return (
    <View style={globalSt.container}>
      <Text>Login:</Text>
      <TextInput style={globalSt.inputs} textContentType="username" />
      <Text>Contraseña:</Text>
      <TextInput
        style={globalSt.inputs}
        textContentType="password"
        secureTextEntry
      />
      <Pressable style={globalSt.boton}>
        <Text>Login</Text>
      </Pressable>
    </View>
  );
}
