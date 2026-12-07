import { formatearFecha } from "@/components/formatearFecha";
import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import globalSt from "../../styles/styles";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.88.206:8000";

const errorMessage = (contenido: string) => {
  Alert.alert("Ocurrió un error", contenido, [{ text: "Ok" }]);
};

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

function Spinner() {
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
    <View style={globalSt.wrapper}>
      <Animated.View style={[globalSt.spinner, estiloAnimado]} />
    </View>
  );
}

export default function Historico() {
  const router = useRouter();
  const [inspeccionesE, setInspeccionesE] = useState<InspeccionResumen[]>([]);
  const [inspeccionesS, setInspeccionesS] = useState<InspeccionResumen[]>([]);
  const [refrescando, setRefrescando] = useState(true);
  const { caja } = useLocalSearchParams<{ caja?: string }>();
  const cajaInicial = typeof caja === "string" ? caja.trim() : "";
  const [busqueda, setBusqueda] = useState(cajaInicial);
  const busquedaDesdeRutaRef = useRef(false);
  const [paginado, setPaginado] = useState(true);
  const baseCargadaRef = useRef<{ entradas: boolean; salidas: boolean }>({
    entradas: false,
    salidas: false,
  });

  const [fechaTurnoI, setFechaTurnoI] = useState<Date | null>(null);
  const [fechaTurnoF, setFechaTurnoF] = useState<Date | null>(null);

  const esMismoDia = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const abrirSelectorFechaYHoraI = () => {
    const ahora = new Date();
    const baseActual = fechaTurnoI ?? ahora;
    const base = baseActual > ahora ? ahora : baseActual;

    // Paso 1: Selector de FECHA
    DateTimePickerAndroid.open({
      value: base,
      mode: "date",
      maximumDate: ahora,
      is24Hour: true,
      onChange: (event, selectedDate) => {
        if (event.type !== "set" || !selectedDate) return;

        const limite = new Date();
        const fechaElegida = new Date(selectedDate);

        if (fechaElegida > limite) {
          fechaElegida.setTime(limite.getTime());
        }

        // Paso 2: Selector de HORA sobre la fecha ya elegida
        DateTimePickerAndroid.open({
          value: fechaElegida,
          mode: "time",
          is24Hour: true,
          maximumDate: esMismoDia(fechaElegida, limite) ? limite : undefined,
          onChange: (timeEvent, selectedTime) => {
            if (timeEvent.type !== "set" || !selectedTime) return;

            const instanteActual = new Date();
            const fechaHoraFinal = new Date(fechaElegida);
            fechaHoraFinal.setHours(
              selectedTime.getHours(),
              selectedTime.getMinutes(),
              0,
              0,
            );

            if (
              esMismoDia(fechaHoraFinal, instanteActual) &&
              fechaHoraFinal > instanteActual
            ) {
              fechaHoraFinal.setHours(
                instanteActual.getHours(),
                instanteActual.getMinutes(),
                0,
                0,
              );
              errorMessage(
                "No puedes seleccionar una hora o minuto posterior a la hora actual.",
              );
            }

            setFechaTurnoI(fechaHoraFinal);
          },
        });
      },
    });
  };

  const abrirSelectorFechaYHoraF = () => {
    const ahora = new Date();
    const baseActual = fechaTurnoF ?? ahora;
    const base = baseActual > ahora ? ahora : baseActual;

    // Paso 1: Selector de FECHA
    DateTimePickerAndroid.open({
      value: base,
      mode: "date",
      maximumDate: ahora,
      is24Hour: true,
      onChange: (event, selectedDate) => {
        if (event.type !== "set" || !selectedDate) return;

        const limite = new Date();
        const fechaElegida = new Date(selectedDate);

        if (fechaElegida > limite) {
          fechaElegida.setTime(limite.getTime());
        }

        // Paso 2: Selector de HORA sobre la fecha ya elegida
        DateTimePickerAndroid.open({
          value: fechaElegida,
          mode: "time",
          is24Hour: true,
          maximumDate: esMismoDia(fechaElegida, limite) ? limite : undefined,
          onChange: (timeEvent, selectedTime) => {
            if (timeEvent.type !== "set" || !selectedTime) return;

            const instanteActual = new Date();
            const fechaHoraFinal = new Date(fechaElegida);
            fechaHoraFinal.setHours(
              selectedTime.getHours(),
              selectedTime.getMinutes(),
              0,
              0,
            );

            if (
              esMismoDia(fechaHoraFinal, instanteActual) &&
              fechaHoraFinal > instanteActual
            ) {
              fechaHoraFinal.setHours(
                instanteActual.getHours(),
                instanteActual.getMinutes(),
                0,
                0,
              );
              errorMessage(
                "No puedes seleccionar una hora o minuto posterior a la hora actual.",
              );
            }

            setFechaTurnoF(fechaHoraFinal);
          },
        });
      },
    });
  };

  const cargarChecklists = useCallback(
    async (
      textoBusqueda: string = "",
      inicio: Date | null = null,
      fin: Date | null = null,
      esEntrada: boolean = true,
    ) => {
      const sinFiltros = !textoBusqueda.trim() && !inicio && !fin;

      try {
        setRefrescando(true);

        const params = new URLSearchParams({
          limite: "20",
          estado: esEntrada ? "entradas" : "salidas",
        });

        if (textoBusqueda.trim()) {
          params.set("caja", textoBusqueda.trim());
        }
        if (inicio) {
          params.set("turno_inicio", inicio.toISOString());
        }
        if (fin) {
          params.set("turno_fin", fin.toISOString());
        }

        const url = `${API_URL}/api/inspecciones?${params.toString()}`;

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

        if (esEntrada) {
          setInspeccionesE(data);
          baseCargadaRef.current.entradas = sinFiltros;
        } else {
          setInspeccionesS(data);
          baseCargadaRef.current.salidas = sinFiltros;
        }
      } catch (error) {
        console.error("Error al cargar checklists:", error);
      } finally {
        setRefrescando(false);
      }
    },
    [],
  );

  useEffect(() => {
    const hayFiltros = Boolean(busqueda.trim() || fechaTurnoI || fechaTurnoF);

    const tieneBase = paginado
      ? baseCargadaRef.current.entradas
      : baseCargadaRef.current.salidas;

    // Solo evitamos la petición si NO hay filtros y ya tenemos la carga base de esta pestaña
    if (!hayFiltros && tieneBase) {
      setRefrescando(false);
      return;
    }

    setRefrescando(true);

    const delay = !hayFiltros ? 0 : busquedaDesdeRutaRef.current ? 0 : 500;

    busquedaDesdeRutaRef.current = false;

    const timer = setTimeout(() => {
      cargarChecklists(busqueda, fechaTurnoI, fechaTurnoF, paginado);
    }, delay);

    return () => clearTimeout(timer);
  }, [busqueda, fechaTurnoI, fechaTurnoF, paginado, cargarChecklists]);

  useEffect(() => {
    const cajaParam = typeof caja === "string" ? caja.trim() : "";
    if (cajaParam) {
      busquedaDesdeRutaRef.current = true;
      setBusqueda(cajaParam);
      setPaginado(true);
    }
  }, [caja]);

  const renderItem = ({ item }: { item: InspeccionResumen }) => (
    <Pressable
      onPress={() =>
        router.replace({
          pathname: "/formatoInsCaja/caja",
          params: {
            id: item.id,
            estado: "reporte",
          },
        })
      }
      android_ripple={{ color: "#e2e8f0" }}
      style={({ pressed }) => [globalSt.card, pressed && globalSt.cardPressed]}
      disabled={item.editado_en == null ? true : false}
    >
      <View style={!item.danos ? globalSt.accentBar : globalSt.accentBarDano} />

      <View style={globalSt.cardContent}>
        <View style={globalSt.headerRow}>
          <View style={globalSt.cajaContainer}>
            <Text style={globalSt.cajaLabel}>CAJA</Text>
            <Text style={globalSt.cajaNumero}>#{item.numero_caja}</Text>
            {item.danos && <Text style={globalSt.danoTag}>DAÑO</Text>}
          </View>

          <View style={globalSt.badge}>
            <Text style={globalSt.badgeText}>
              {item.linea_transportista} • {item.tipo}&apos;
            </Text>
          </View>
        </View>

        <View style={globalSt.footerRow}>
          <View style={globalSt.infoItem}>
            <Ionicons name="person-outline" size={16} color="#00b50c" />
            <Text style={globalSt.infoTextPrimary} numberOfLines={1}>
              Entrada por: {item.auditor_yarda}
            </Text>
          </View>

          <View style={globalSt.datesColumn}>
            <View style={globalSt.infoItem}>
              <Ionicons name="calendar-outline" size={16} color="#475569" />
              <Text style={globalSt.infoTextDate}>
                Entrada: {formatearFecha(item.creado_en)}
              </Text>
            </View>

            <View style={globalSt.infoItem}>
              <Ionicons name="time-outline" size={16} color="#475569" />
              <Text style={globalSt.infoTextDate}>
                Salida:{" "}
                {item.editado_en
                  ? formatearFecha(item.editado_en)
                  : "Sin salida registrada."}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {paginado && (
        <View style={globalSt.actionIcon}>
          <Pressable
            onPress={() => {
              router.replace({
                pathname: "/formatoInsCaja/caja",
                params: {
                  id: item.id,
                  estado: "editar",
                },
              });
            }}
            style={({ pressed }) => [
              globalSt.editButton,
              pressed && globalSt.cardPressed,
            ]}
            android_ripple={{ color: "#e2e8f0" }}
          >
            <Text style={globalSt.tabTextActive}>Editar</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              router.replace({
                pathname: "/formatoInsCaja/caja",
                params: {
                  id: item.id,
                  estado: "salida",
                },
              });
            }}
            style={({ pressed }) => [
              globalSt.departButton,
              pressed && globalSt.cardPressed,
            ]}
            android_ripple={{ color: "#e2e8f0" }}
          >
            <Text style={globalSt.tabTextActive}>Salida</Text>
          </Pressable>
        </View>
      )}

      {/* <View style={globalSt.actionIcon}>
        <Ionicons name="chevron-forward" size={24} color="#2563eb" />
      </View> */}
    </Pressable>
  );

  return (
    <View style={globalSt.screen}>
      {/* Tarjeta de búsqueda con el mismo lenguaje visual que las tarjetas */}
      <View style={globalSt.searchWrapper}>
        <View
          style={{
            width: "auto",
          }}
        >
          <Pressable
            style={[globalSt.menuButton]}
            onPress={() => {
              router.replace("/");
            }}
          >
            <Text style={globalSt.buttonTitle}>Inicio</Text>
          </Pressable>
        </View>
        <View style={globalSt.searchCard}>
          <View style={globalSt.searchAccentBar} />

          <View style={globalSt.searchContent}>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={globalSt.searchLabel}>BÚSQUEDA DE CAJA</Text>
              {(busqueda.length > 0 || fechaTurnoI || fechaTurnoF) && (
                <Text
                  style={[globalSt.searchLabel, { color: "blue" }]}
                  onPress={() => {
                    setBusqueda("");
                    setFechaTurnoI(null);
                    setFechaTurnoF(null);
                  }}
                >
                  {" "}
                  Limpiar filtros
                </Text>
              )}
            </View>

            <View style={globalSt.searchInputRow}>
              <Ionicons name="search" size={20} color="#2563eb" />
              <TextInput
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Ej. 72720..."
                placeholderTextColor="#94a3b8"
                keyboardType="numeric"
                style={globalSt.searchInput}
              />

              {busqueda.length > 0 && (
                <Pressable onPress={() => setBusqueda("")} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color="#64748b" />
                </Pressable>
              )}

              <Pressable
                onPress={abrirSelectorFechaYHoraI}
                style={[
                  globalSt.dateFilterButton,
                  fechaTurnoI && globalSt.dateFilterButtonActive,
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={fechaTurnoI ? "#ffffff" : "#1d4ed8"}
                />
                <Text
                  style={[
                    globalSt.dateFilterText,
                    fechaTurnoI && globalSt.dateFilterTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {fechaTurnoI ? formatearFecha(fechaTurnoI) : "Inicio"}
                </Text>
              </Pressable>

              {fechaTurnoI && (
                <Pressable onPress={() => setFechaTurnoI(null)} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color="#dc2626" />
                </Pressable>
              )}

              <Pressable
                onPress={abrirSelectorFechaYHoraF}
                style={[
                  globalSt.dateFilterButton,
                  fechaTurnoF && globalSt.dateFilterButtonActive,
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={fechaTurnoF ? "#ffffff" : "#1d4ed8"}
                />
                <Text
                  style={[
                    globalSt.dateFilterText,
                    fechaTurnoF && globalSt.dateFilterTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {fechaTurnoF ? formatearFecha(fechaTurnoF) : "Fin"}
                </Text>
              </Pressable>

              {fechaTurnoF && (
                <Pressable onPress={() => setFechaTurnoF(null)} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color="#dc2626" />
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Selector de Entradas (Página 1) y Salidas (Página 2) */}
      <View style={globalSt.tabsWrapper}>
        <View style={globalSt.tabsContainer}>
          <Pressable
            onPress={() => setPaginado(true)}
            android_ripple={{ color: "#dbeafe" }}
            style={({ pressed }) => [
              globalSt.tabButton,
              paginado && globalSt.tabButtonActive,
              pressed && globalSt.tabButtonPressed,
            ]}
          >
            <Ionicons
              name="log-in-outline"
              size={20}
              color={paginado ? "#ffffff" : "#1d4ed8"}
            />
            <Text
              style={[globalSt.tabText, paginado && globalSt.tabTextActive]}
            >
              Entradas
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPaginado(false)}
            android_ripple={{ color: "#dbeafe" }}
            style={({ pressed }) => [
              globalSt.tabButton,
              !paginado && globalSt.tabButtonActive,
              pressed && globalSt.tabButtonPressed,
            ]}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={!paginado ? "#ffffff" : "#1d4ed8"}
            />
            <Text
              style={[globalSt.tabText, !paginado && globalSt.tabTextActive]}
            >
              Salidas
            </Text>
          </Pressable>
        </View>
      </View>

      {!refrescando ? (
        <FlatList
          data={paginado ? inspeccionesE : inspeccionesS}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={globalSt.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() =>
                cargarChecklists(busqueda, fechaTurnoI, fechaTurnoF, paginado)
              }
            />
          }
          ListEmptyComponent={
            refrescando ? undefined : (
              <Text style={globalSt.emptyText}>
                {busqueda.trim() || fechaTurnoI || fechaTurnoF
                  ? "No se encontraron registros con esos filtros."
                  : paginado
                    ? "No hay entradas registradas."
                    : "No hay salidas registradas."}
              </Text>
            )
          }
        />
      ) : (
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
            Cargando...
          </Text>
          <Spinner />
        </View>
      )}

      <View style={{ marginBottom: 10 }} />
    </View>
  );
}
