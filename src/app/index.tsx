import { Ionicons } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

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
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.menuContainer}>
        <Text style={styles.headerTitle}>Panel de Operaciones</Text>
        <Text style={styles.headerSubtitle}>
          Selecciona una opción para continuar
        </Text>

        <View style={styles.buttonsList}>
          {MENU_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.replace(item.ruta)}
              android_ripple={{ color: "#dbeafe" }}
              style={({ pressed }) => [
                styles.menuButton,
                item.destacado && styles.menuButtonDestacado,
                pressed && styles.menuButtonPressed,
              ]}
            >
              <View
                style={[
                  styles.iconBox,
                  item.destacado && styles.iconBoxDestacado,
                ]}
              >
                <Ionicons
                  name={item.icono}
                  size={28}
                  color={item.destacado ? "#ffffff" : "#1d4ed8"}
                />
              </View>

              <View style={styles.textGroup}>
                <Text
                  style={[
                    styles.buttonTitle,
                    item.destacado && styles.buttonTitleDestacado,
                  ]}
                >
                  {item.titulo}
                </Text>
                {item.subtitulo ? (
                  <Text style={styles.buttonSubtitle}>{item.subtitulo}</Text>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  // flexGrow: 1 + justifyContent: "center" centra el bloque cuando cabe en pantalla,
  // pero permite hacer scroll si en el futuro agregas muchos botones.
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  menuContainer: {
    width: "100%",
    maxWidth: 600, // Evita que los botones se estiren demasiado en tabletas apaisadas
    alignSelf: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#475569",
    marginTop: 4,
    marginBottom: 24,
    textAlign: "center",
  },
  buttonsList: {
    width: "100%",
    gap: 16, // Separación uniforme automática para cualquier cantidad de botones
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    minHeight: 82,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    gap: 16,
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  menuButtonDestacado: {
    borderColor: "#2563eb",
    backgroundColor: "#eff6ff",
  },
  menuButtonPressed: {
    transform: [{ scale: 0.99 }],
    borderColor: "#1d4ed8",
    backgroundColor: "#f8fafc",
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#dbeafe",
    justifyContent: "center",
    alignItems: "center",
  },
  iconBoxDestacado: {
    backgroundColor: "#2563eb",
  },
  textGroup: {
    flex: 1,
    gap: 3,
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  buttonTitleDestacado: {
    color: "#1e3a8a",
  },
  buttonSubtitle: {
    fontSize: 14,
    color: "#475569",
  },
});
