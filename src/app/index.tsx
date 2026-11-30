import { router } from "expo-router";
import { Text, View, ScrollView, TouchableOpacity } from "react-native";

export default function Index() {
  return (
    <ScrollView>
      <View style={{ flex: 1, padding: 10 }}>
        <View style={{ flex: 1, padding: 2 }}>
          <TouchableOpacity
            style={{
              borderStyle: "solid",
              borderWidth: 4,
              borderColor: "black",
            }}
            onPress={() => {
              router.push("../login");
            }}
          >
            <Text>Login</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, padding: 2 }}>
          <TouchableOpacity
            style={{
              borderStyle: "solid",
              borderWidth: 4,
              borderColor: "black",
            }}
            onPress={() => {
              router.push("/formatoInsCaja/[id]");
            }}
          >
            <Text>Inspección de cajas</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, padding: 2 }}>
          <TouchableOpacity
            style={{
              borderStyle: "solid",
              borderWidth: 4,
              borderColor: "black",
            }}
            onPress={() => {
              router.push("/formatoInsCaja/historico");
            }}
          >
            <Text>Histórico de cajas</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, padding: 2 }}>
          <TouchableOpacity
            style={{
              borderStyle: "solid",
              borderWidth: 4,
              borderColor: "black",
            }}
            onPress={() => {
              router.push("/_sitemap");
            }}
          >
            <Text>HRI de Jack</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
