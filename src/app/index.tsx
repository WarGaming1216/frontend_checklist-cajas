import { Ionicons } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import globalSt from "../styles/styles";

interface MenuItem {
  id: string;
  titulo: string;
  subtitulo?: string;
  ruta: Href;
  icono: keyof typeof Ionicons.glyphMap;
  destacado?: boolean;
}

// Agrega o quita botones aquí sin repetir estilos ni JSX
const MENU_ITEMS: MenuItem[] = [
  {
    id: "login",
    titulo: "Login",
    subtitulo: "Sesión y datos del auditor",
    ruta: "/",
    icono: "person-circle-outline",
    destacado: false,
  },
  {
    id: "entrada-caja",
    titulo: "Inspección de cajas",
    subtitulo: "Registro de entrada de caja",
    ruta: "/formatoInsCaja/caja",
    icono: "log-in-outline",
    destacado: true,
  },
  {
    id: "historico-caja",
    titulo: "Histórico de cajas",
    subtitulo: "Consulta y registro de salida de cajas",
    ruta: "/formatoInsCaja/historico",
    icono: "clipboard-outline",
    destacado: true,
  },
  {
    id: "bitacora",
    titulo: "Bitácora",
    subtitulo: "Consulta de entradas, ediciones y salidas en sistema",
    ruta: "/",
    icono: "reader-outline",
    destacado: false,
  },
  {
    id: "dashboard",
    titulo: "Dashboard de cajas",
    subtitulo: "Gráficas históricas de las cajas en sistema",
    ruta: "/",
    icono: "bar-chart-outline",
    destacado: false,
  },
  {
    id: "hri-jack",
    titulo: "HRI de Jack",
    subtitulo: "Módulo de inspección HRI",
    ruta: "/",
    icono: "construct-outline",
  },
];

export default function Index() {
  return (
    <ScrollView
      style={globalSt.screen}
      contentContainerStyle={globalSt.scrollContent}
    >
      <View style={globalSt.menuContainer}>
        <Text style={globalSt.headerTitle}>Panel de Operaciones</Text>
        <Text style={globalSt.headerSubtitle}>
          Selecciona una opción para continuar
        </Text>

        <View style={globalSt.buttonsList}>
          {MENU_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.replace(item.ruta)}
              android_ripple={{ color: "#dbeafe" }}
              style={({ pressed }) => [
                globalSt.menuButton,
                item.destacado && globalSt.menuButtonDestacado,
                pressed && globalSt.menuButtonPressed,
              ]}
            >
              <View
                style={[
                  globalSt.iconBox,
                  item.destacado && globalSt.iconBoxDestacado,
                ]}
              >
                <Ionicons
                  name={item.icono}
                  size={28}
                  color={item.destacado ? "#ffffff" : "#1d4ed8"}
                />
              </View>

              <View style={globalSt.textGroup}>
                <Text
                  style={[
                    globalSt.buttonTitle,
                    item.destacado && globalSt.buttonTitleDestacado,
                  ]}
                >
                  {item.titulo}
                </Text>
                {item.subtitulo ? (
                  <Text style={globalSt.buttonSubtitle}>{item.subtitulo}</Text>
                ) : null}
              </View>

              <Ionicons
                name="chevron-forward"
                size={24}
                color={item.destacado ? "#1d4ed8" : "#64748b"}
              />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
