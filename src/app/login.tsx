import globalSt from "@/styles/styles";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.88.206:8000";

interface Modulos {
  nombre: string;
}

interface Usuarios {
  id: number;
  nombre: string;
  username: string;
  rol: string;
  modulos: Modulos[];
}

export default function Login() {
  const [listado, setListado] = useState<Usuarios[]>([]);
  const [refrescando, setRefrescando] = useState(true);
  const [loading, setLoading] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [pin, setPin] = useState("");

  const renderItem = ({ item }: { item: Usuarios }) => {
    return (
      <Pressable
        android_ripple={{ color: "#dbeafe" }}
        style={({ pressed }) => [
          globalSt.menuButton,
          pressed && globalSt.menuButtonPressed,
        ]}
      >
        <View style={[globalSt.textGroup, { flexDirection: "row", gap: 10 }]}>
          <View style={globalSt.iconBox}>
            <Ionicons
              name="person-circle-outline"
              size={28}
              color={"#1d4ed8"}
            />
          </View>
          <View style={{ minWidth: 150 }}>
            <Text style={globalSt.buttonTitle}>{item.nombre}</Text>
            <View style={{ flexDirection: "row", gap: 20 }}>
              <Text
                style={[
                  globalSt.buttonSubtitle,
                  { textTransform: "uppercase" },
                ]}
              >
                {item.rol}
              </Text>
            </View>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                gap: 10,
                width: "100%",
                flexDirection: "column",
                padding: 10,
              }}
            >
              <View style={globalSt.searchInputRow}>
                <TextInput
                  value={pin}
                  onChangeText={setPin}
                  placeholder="PIN"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  passwordRules="*"
                  style={globalSt.searchInput}
                />
                <Pressable
                  android_ripple={{ color: "#dbeafe", borderless: true }}
                  style={({ pressed }) => [
                    pressed && globalSt.menuButtonPressed,
                  ]}
                >
                  <Ionicons
                    name="chevron-forward-circle-outline"
                    size={20}
                    color="#2563eb"
                  />
                </Pressable>
              </View>
              <View
                style={{
                  alignItems: "center",
                }}
              >
                <Pressable onPress={() => loginUsuario()}>
                  <Text>Login</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  const listadoUser = async () => {
    try {
      setRefrescando(true);
      const res = await fetch(`${API_URL}/api/auth/usuarios`);

      if (!res.ok) {
        Alert.alert("Fallo en la BD", "Hubo un fallo en la BD");
      }

      const data = await res.json();
      setListado(data);
      setRefrescando(false);
    } catch (exception) {
      Alert.alert(
        "Error en conexión",
        `Ocurrió un error durante la conexión: ${exception}`,
      );
    }
  };

  const loginUsuario = async () => {
    setLoading(true);
    try {
      if (usuario.trim() == "") {
        Alert.alert("Faltan credenciales", "Selecciona un usuario");
        return;
      }

      if (pin.trim() == "") {
        Alert.alert("Faltan credenciales", "Ingresa un pin para ese usuario");
        return;
      }

      const loginPayload = { username: usuario, password: pin };

      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginPayload),
      });

      if (!res.ok) {
        Alert.alert("Fallo en la BD", "Hubo un fallo en la BD");
      }

      const data = await res.json();
      Alert.alert("Inicio exitoso", `Se inició sesión con éxito ${data}`);
    } catch (exception) {
      Alert.alert(
        "Error de login",
        `Ocurrió un error en el login: ${exception}`,
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    listadoUser();
  }, [listadoUser()]);

  return (
    <View
      style={{
        flexGrow: 1,
        paddingVertical: 32,
        paddingHorizontal: 20,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 500,
          alignSelf: "center",
        }}
      >
        <FlatList
          data={listado}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={globalSt.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() => listadoUser()}
            />
          }
          ListEmptyComponent={
            refrescando ? undefined : (
              <Text style={globalSt.emptyText}>No hay usuarios en la BD.</Text>
            )
          }
        />
      </View>
      <View style={{ marginBottom: 10 }} />
    </View>
  );
}
