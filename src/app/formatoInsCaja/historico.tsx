import { formatearFecha } from "@/components/formatearFecha";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.88.206:8000";

interface InspeccionResumen {
  id: number;
  linea_transportista: string;
  numero_caja: string;
  numero_economico: string;
  tipo: string;
  ejes: boolean;
  auditor_yarda: string;
  creado_en: string;
  danos: boolean;
}

export default function Historico() {
  const router = useRouter();
  const [inspecciones, setInspecciones] = useState<InspeccionResumen[]>([]);
  const [refrescando, setRefrescando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargarChecklists = useCallback(async (textoBusqueda: string = "") => {
    try {
      setRefrescando(true);

      const baseUrl = `${API_URL}/api/inspecciones?limite=20`;
      const url = textoBusqueda.trim()
        ? `${baseUrl}&caja=${encodeURIComponent(textoBusqueda.trim())}`
        : baseUrl;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      setInspecciones(data);
    } catch (error) {
      console.error("Error al cargar checklists:", error);
    } finally {
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      cargarChecklists(busqueda);
    }, 500);

    return () => clearTimeout(timer);
  }, [busqueda, cargarChecklists]);

  const renderItem = ({ item }: { item: InspeccionResumen }) => (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/formatoInsCaja/caja",
          params: { id: item.id },
        })
      }
      android_ripple={{ color: "#e2e8f0" }}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={!item.danos ? styles.accentBar : styles.accentBarDano} />

      <View style={styles.cardContent}>
        <View style={styles.headerRow}>
          <View style={styles.cajaContainer}>
            <Text style={styles.cajaLabel}>CAJA</Text>
            <Text style={styles.cajaNumero}>#{item.numero_caja}</Text>
            {item.danos && <Text style={styles.danoTag}>DAÑO</Text>}
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {item.linea_transportista} • {item.tipo}&apos;
            </Text>
          </View>
        </View>

        <View style={styles.footerRow}>
          <View style={styles.infoItem}>
            <Ionicons name="person-outline" size={16} color="#475569" />
            <Text style={styles.infoTextPrimary} numberOfLines={1}>
              {item.auditor_yarda}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Ionicons name="calendar-outline" size={16} color="#475569" />
            <Text style={styles.infoTextDate}>
              {formatearFecha(item.creado_en)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actionIcon}>
        <Ionicons name="chevron-forward" size={24} color="#2563eb" />
      </View>
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      {/* Tarjeta de búsqueda con el mismo lenguaje visual que las tarjetas */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchCard}>
          <View style={styles.searchAccentBar} />

          <View style={styles.searchContent}>
            <Text style={styles.searchLabel}>BÚSQUEDA DE CAJA</Text>

            <View style={styles.searchInputRow}>
              <Ionicons name="search" size={20} color="#2563eb" />
              <TextInput
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Ej. 1045..."
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                style={styles.searchInput}
              />
              {busqueda.length > 0 && (
                <Pressable
                  onPress={() => setBusqueda("")}
                  hitSlop={8}
                  style={styles.clearButton}
                >
                  <Ionicons name="close-circle" size={22} color="#64748b" />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>

      <FlatList
        data={inspecciones}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => cargarChecklists(busqueda)}
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {busqueda.trim()
              ? `No se encontraron cajas con "${busqueda}".`
              : "No hay inspecciones registradas."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  searchAccentBar: {
    width: 6,
    alignSelf: "stretch",
    backgroundColor: "#1d4ed8",
  },
  searchContent: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 6,
  },
  searchLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 0.8,
  },
  searchInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 10,
    minHeight: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
    paddingVertical: 6,
  },
  clearButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardPressed: {
    backgroundColor: "#f8fafc",
    transform: [{ scale: 0.99 }],
    borderColor: "#2563eb",
  },
  accentBar: {
    width: 6,
    alignSelf: "stretch",
    backgroundColor: "#2563eb",
  },
  accentBarDano: {
    width: 6,
    alignSelf: "stretch",
    backgroundColor: "#eb2525",
  },
  cardContent: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  cajaContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  cajaLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 0.8,
  },
  danoTag: {
    fontSize: 12,
    fontWeight: "800",
    color: "#dc2626",
    backgroundColor: "#fef2f2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fecaca",
    marginLeft: 4,
  },
  cajaNumero: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
  },
  badge: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1d4ed8",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 8,
    gap: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  infoTextPrimary: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
  },
  infoTextDate: {
    fontSize: 14,
    fontWeight: "500",
    color: "#475569",
  },
  actionIcon: {
    paddingRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 40,
    fontSize: 16,
  },
});
