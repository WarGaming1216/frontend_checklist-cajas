import { formatearFecha } from "@/components/formatearFecha";
import globalSt from "@/styles/styles";
import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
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
  editado_en: string | null;
  danos: boolean;
}

export default function Historico() {
  const router = useRouter();
  const [inspecciones, setInspecciones] = useState<InspeccionResumen[]>([]);
  const [inspeccionesE, setInspeccionesE] = useState<InspeccionResumen[]>([]);
  const [inspeccionesS, setInspeccionesS] = useState<InspeccionResumen[]>([]);
  const [refrescando, setRefrescando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [paginado, setPaginado] = useState(true);

  const [fechaTurno, setFechaTurno] = useState<Date | null>(null);

  const abrirSelectorFechaYHora = () => {
    const base = fechaTurno ?? new Date();

    // Paso 1: Selector de FECHA
    DateTimePickerAndroid.open({
      value: base,
      mode: "date",
      is24Hour: true,
      onValueChange: (_event, selectedDate) => {
        if (!selectedDate) return;

        const fechaElegida = new Date(selectedDate);

        // Paso 2: Selector de HORA sobre la fecha ya elegida
        DateTimePickerAndroid.open({
          value: fechaElegida,
          mode: "time",
          is24Hour: true,
          onValueChange: (_timeEvent, selectedTime) => {
            if (!selectedTime) return;

            const fechaHoraFinal = new Date(fechaElegida);
            fechaHoraFinal.setHours(selectedTime.getHours());
            fechaHoraFinal.setMinutes(selectedTime.getMinutes());
            fechaHoraFinal.setSeconds(0);
            fechaHoraFinal.setMilliseconds(0);

            setFechaTurno(fechaHoraFinal);
          },
          onDismiss: () => {
            // Si cancela la hora, no actualizamos fechaTurno
          },
        });
      },
      onDismiss: () => {
        // Si cancela la fecha, no abrimos el selector de hora ni modificamos fechaTurno
      },
    });
  };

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

      const data: InspeccionResumen[] = await response.json();

      const soloEntrada = data.filter((item) => !item.editado_en);

      const conSalida = data.filter((item) => Boolean(item.editado_en));

      setInspecciones(data);
      setInspeccionesE(soloEntrada);
      setInspeccionesS(conSalida);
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
        router.replace({
          pathname: "/formatoInsCaja/caja",
          params: {
            id: item.id,
            soloLectura: item.editado_en ? "true" : "false",
          },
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

          <View style={styles.datesColumn}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={16} color="#475569" />
              <Text style={styles.infoTextDate}>
                Entrada: {formatearFecha(item.creado_en)}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={16} color="#475569" />
              <Text style={styles.infoTextDate}>
                Salida:{" "}
                {item.editado_en
                  ? formatearFecha(item.editado_en)
                  : "Sin salida"}
              </Text>
            </View>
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
        <View
          style={{
            width: "auto",
          }}
        >
          <Pressable
            style={[globalSt.menuButton, { flex: 1, justifyContent: "center" }]}
            onPress={() => {
              router.replace("/");
            }}
          >
            <Text style={globalSt.buttonTitle}>Inicio</Text>
          </Pressable>
        </View>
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
                <Pressable onPress={() => setBusqueda("")} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color="#64748b" />
                </Pressable>
              )}

              <Pressable
                onPress={abrirSelectorFechaYHora}
                style={[
                  styles.dateFilterButton,
                  fechaTurno && styles.dateFilterButtonActive,
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={fechaTurno ? "#ffffff" : "#1d4ed8"}
                />
                <Text
                  style={[
                    styles.dateFilterText,
                    fechaTurno && styles.dateFilterTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {fechaTurno
                    ? fechaTurno.toLocaleString("es-MX", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Turno"}
                </Text>
              </Pressable>

              {fechaTurno && (
                <Pressable onPress={() => setFechaTurno(null)} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color="#dc2626" />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Selector de Entradas (Página 1) y Salidas (Página 2) */}
      <View style={styles.tabsWrapper}>
        <View style={styles.tabsContainer}>
          <Pressable
            onPress={() => setPaginado(true)}
            android_ripple={{ color: "#dbeafe" }}
            style={({ pressed }) => [
              styles.tabButton,
              paginado && styles.tabButtonActive,
              pressed && styles.tabButtonPressed,
            ]}
          >
            <Ionicons
              name="log-in-outline"
              size={20}
              color={paginado ? "#ffffff" : "#1d4ed8"}
            />
            <Text style={[styles.tabText, paginado && styles.tabTextActive]}>
              Entradas
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPaginado(false)}
            android_ripple={{ color: "#dbeafe" }}
            style={({ pressed }) => [
              styles.tabButton,
              !paginado && styles.tabButtonActive,
              pressed && styles.tabButtonPressed,
            ]}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={!paginado ? "#ffffff" : "#1d4ed8"}
            />
            <Text style={[styles.tabText, !paginado && styles.tabTextActive]}>
              Salidas
            </Text>
          </Pressable>
        </View>
      </View>

      {paginado ? (
        <FlatList
          data={inspeccionesE}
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
                ? `No se encontró la caja ${busqueda}.`
                : "No hay entradas registradas."}
            </Text>
          }
        />
      ) : (
        <FlatList
          data={inspeccionesS}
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
                : "No hay salidas registradas."}
            </Text>
          }
        />
      )}

      <View style={{ marginBottom: 10 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  searchWrapper: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
    gap: 15,
  },
  searchCard: {
    flex: 1,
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
  tabsWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  tabsContainer: {
    flexDirection: "row",
    gap: 12,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 50,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    elevation: 2,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  tabButtonActive: {
    backgroundColor: "#2563eb",
    borderColor: "#1d4ed8",
    elevation: 4,
  },
  tabButtonPressed: {
    transform: [{ scale: 0.99 }],
  },
  tabText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1e293b",
  },
  tabTextActive: {
    color: "#ffffff",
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
  datesColumn: {
    alignItems: "flex-end",
    gap: 4,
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
    fontSize: 13,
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
  placeholderPage: {
    flex: 1,
    margin: 16,
    padding: 24,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    elevation: 2,
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  placeholderSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  dateFilterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  dateFilterButtonActive: {
    backgroundColor: "#2563eb",
    borderColor: "#1d4ed8",
  },
  dateFilterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1d4ed8",
  },
  dateFilterTextActive: {
    color: "#ffffff",
  },
});
