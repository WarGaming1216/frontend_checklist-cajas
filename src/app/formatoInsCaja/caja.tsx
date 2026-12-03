import { SelectorEstado } from "@/components/PressableEntSal";
import { SelectorTipoC } from "@/components/PressableTipoC";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ComponentRef, useEffect, useRef, useState } from "react";
import {
  Button,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import globalSt from "../../styles/styles";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.88.206:8000";

const lineas = [
  { nombre: "Flota interna" },
  { nombre: "Valadez" },
  { nombre: "Del Bosque" },
  { nombre: "AGS Integral" },
];

// Definimos las secciones con una clave única (key) que será la misma en tu JSON de PostgreSQL
const SECCIONES = [
  {
    key: "frontal",
    titulo: "ESTRUCTURA FRONTAL",
    // imagen: require("../../images/Frente.jpg"),
    // imgStyle: { width: 300, height: 300, right: 15, top: 15 },
    items: [
      "1.- Gomitas",
      "2.- Manitas (azul y roja)",
      "3.- Mangueras de entrada (azul y roja)",
      "4.- Hembra y base 7 líneas",
      "5.- Paneles",
      "6.- Poste esquinero izquierdo",
      "7.- Poste esquinero derecho",
      "8.- Borda frontal superior",
      "9.- Plafones superior de cuartos",
      "10.- Otros",
    ],
  },
  {
    key: "lateral_izq",
    titulo: "ESTRUCTURA LATERAL IZQUIERDA",
    // imagen: require("../../images/Izquierdo.png"),
    // imgStyle: { width: 350, height: 120, right: 0, top: 75 },
    items: [
      "1.- Paneles",
      "2.- Postes",
      "3.- Cejas de Toldo",
      "4.- Borda superior",
      "5.- Borda inferior",
      "6.- Plafon direccional y base",
      "7.- Plafon ABS y cuartos",
      "8.- Otros",
    ],
  },
  {
    key: "trasera",
    titulo: "ESTRUCTURA TRASERA",
    // imagen: null,
    // imgStyle: { width: 0, height: 0 },
    items: [
      "1.- Base porta, candado y maroma",
      "2.- Base de bisagras",
      "3.- Bisagras",
      "4.- Estribo y soportes",
      "5.- Plafoneras",
      "6.- Plafones inferiores, direccional y stop",
      "7.- Gancho Tiron (placa, tornillería y chamber)",
      "8.- Otros",
    ],
  },
  {
    key: "lateral_der",
    titulo: "ESTRUCTURA LATERAL DERECHA",
    // imagen: require("../../images/Derecho.png"),
    // imgStyle: { width: 350, height: 120, right: 0, top: 75 },
    items: [
      "1.- Paneles",
      "2.- Postes",
      "3.- Cejas de Toldo",
      "4.- Borda superior",
      "5.- Borda inferior",
      "6.- Plafon direccional y base",
      "7.- Plafon ABS y cuartos",
      "8.- Otros",
    ],
  },
  {
    key: "inferior_sus",
    titulo: "ESTRUCTURA INFERIOR Y SUSPENSIÓN",
    // imagen: require("../../images/Inferior.png"),
    // imgStyle: { width: 266, height: 171, right: 35, top: 10 },
    items: [
      "1.- Placa de enganche y perno rey",
      "2.- Manivela y punto de soldadura en tornillo",
      "3.- Loderas y base de loderas",
      "4.- Llantas",
      "5.- Otros",
    ],
  },
  {
    key: "servicios",
    titulo: "SERVICIOS",
    // imagen: null,
    // imgStyle: { width: 0, height: 0 },
    items: ["1.- Revisión general en frenos (luces/cableado)"],
  },
] as const;

type SeccionKey = (typeof SECCIONES)[number]["key"];

interface CeldaForm {
  entrada: string;
  salida: string;
}

type EstadoFormulario = Record<SeccionKey, CeldaForm[]>;

const crearEstadoInicial = (): EstadoFormulario => {
  const inicial = {} as EstadoFormulario;
  for (const seccion of SECCIONES) {
    inicial[seccion.key] = seccion.items.map(() => ({
      entrada: "B",
      salida: "B",
    }));
  }
  return inicial;
};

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
    <View style={styles.wrapper}>
      <Animated.View style={[styles.spinner, estiloAnimado]} />
    </View>
  );
}

export default function Caja() {
  const { id, soloLectura } = useLocalSearchParams<{
    id?: string;
    soloLectura?: string;
  }>();
  const [auditor, setAuditor] = useState("");
  const [numCaja, setNumCaja] = useState("");
  const [numTractoE, setNumTractoE] = useState("");
  const [numTractoS, setNumTractoS] = useState("");
  const [numPrecinto, setNumPrecinto] = useState("");
  const [tipoC, setTipoC] = useState("40");
  const [comentEntrada, setComentEntrada] = useState("");
  const [comentSalida, setComentSalida] = useState("");
  const [lineaTrs, setLineaTrs] = useState("Flota interna");
  const [ejes, setEjes] = useState(true);
  const [loading, setLoading] = useState(false);
  const [mLoading, setMLoading] = useState(false);

  const router = useRouter();
  const esModoSalida = Boolean(id);

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const inputEntradaRef = useRef<ComponentRef<typeof TextInput>>(null);
  const inputSalidaRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [formData, setFormData] =
    useState<EstadoFormulario>(crearEstadoInicial);

  const actualizarCelda = (
    seccionKey: SeccionKey,
    index: number,
    tipo: "entrada" | "salida",
    valor: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [seccionKey]: prev[seccionKey].map((fila, i) =>
        i === index ? { ...fila, [tipo]: valor } : fila,
      ),
    }));
  };

  const handleGuardar = async () => {
    const fotosDanos: string[] = [];
    const hayDanos = evaluarDanos(formData, fotosDanos);
    try {
      if (auditor.trim() == "") {
        alert("No hay un auditor asignado al checklist");
        hacerScrollAlInicio();
        return;
      }

      if (
        numCaja.trim() == "" ||
        numTractoE.trim() == "" ||
        numPrecinto.trim() == ""
      ) {
        alert("Revisa los datos de caja, tracto o precinto.");
        hacerScrollAlInicio();
        return;
      }

      if (esModoSalida && numTractoS.trim() == "") {
        alert("Agrega el número de tracto de salida");
        hacerScrollAlInicio();
        return;
      }

      setLoading(true);
      if (loading) {
        setMLoading(true);
      }

      const url = esModoSalida
        ? `${API_URL}/api/inspecciones/${id}`
        : `${API_URL}/api/inspecciones`;

      const method = esModoSalida ? "PUT" : "POST";

      const bodyPayload = esModoSalida
        ? {
            numero_economico_s: numTractoS,
            comentarios_salida: comentSalida,
            firma_op_s: null,
            firma_ay_s: null,
            danos: hayDanos,
            inspeccion: formData,
          }
        : {
            linea_transportista: lineaTrs,
            numero_caja: numCaja,
            numero_economico: numTractoE,
            numero_precinto: numPrecinto,
            tipo: tipoC,
            ejes: ejes,
            danos: hayDanos,
            auditor_yarda: auditor,
            comentarios_entrada: comentEntrada,
            firma_op_e: null,
            firma_ay_e: null,
            imagen_danos: [],
            imagen_conductor: null,
            inspeccion: formData,
          };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      const result = await response.json();
      setLoading(false);
      setMLoading(false);

      if (!response.ok) {
        const detalleTexto = Array.isArray(result.detail)
          ? result.detail
              .map((err: any) => `${err.loc?.join(".")}: ${err.msg}`)
              .join("\n")
          : result.detail || "Error en el servidor";
        throw new Error(detalleTexto);
      }

      alert(
        `Inspección #${result.id} guardada (Daños: ${hayDanos ? "SÍ" : "NO"})`,
      );
      esModoSalida
        ? router.replace("/formatoInsCaja/historico")
        : [
            setAuditor(""),
            setNumCaja(""),
            setNumTractoE(""),
            setNumPrecinto(""),
            setLineaTrs("Flota interna"),
            setTipoC("40"),
            setEjes(true),
            setComentEntrada(""),
            setFormData(crearEstadoInicial),
          ];
      hacerScrollAlInicio();
    } catch (error: any) {
      alert(`Error al conectar: ${error?.message ?? String(error)}`);
    }
  };

  function recorrido() {
    ejes ? setEjes(false) : setEjes(true);
  }

  useEffect(() => {
    const hideEvent =
      Platform.OS === "android" ? "keyboardDidHide" : "keyboardWillHide";

    const keyboardSubscription = Keyboard.addListener(hideEvent, () => {
      inputEntradaRef.current?.blur();
      inputSalidaRef.current?.blur();
    });

    return () => {
      keyboardSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!id) return;

    const cargarInspeccion = async () => {
      try {
        const res = await fetch(`${API_URL}/api/inspecciones/${id}`);
        if (!res.ok) throw new Error("No se pudo cargar la inspección");

        const data = await res.json();

        setAuditor(data.auditor_yarda);
        setLineaTrs(data.linea_transportista);
        setNumCaja(data.numero_caja);
        setNumTractoE(data.numero_economico);
        setNumTractoS(data.numero_economico_s ?? "");
        setTipoC(data.tipo);
        setEjes(data.ejes);
        setNumPrecinto(data.numero_precinto);
        setComentEntrada(data.comentarios_entrada ?? "");
        setComentSalida(data.comentarios_salida ?? "");

        // Carga las 80 respuestas (entradas previas + salidas) directamente en el formulario
        if (data.inspeccion) {
          setFormData(data.inspeccion);
        }
      } catch (error: any) {
        alert(`Error al cargar: ${error.message}`);
      }
    };

    cargarInspeccion();
  }, [id]);

  const hacerScrollAlFinal = () => {
    // Pequeño delay para dar tiempo a que el teclado termine de desplegarse en Android
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const hacerScrollAlInicio = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  // Función pura que evalúa los 80 campos + las fotos
  const evaluarDanos = (
    datosInspeccion: EstadoFormulario,
    fotosDanos: string[] = [],
  ): boolean => {
    const tieneDEnChecklist = Object.values(datosInspeccion).some((seccion) =>
      seccion.some(
        (celda) =>
          celda.entrada.toUpperCase() === "D" ||
          celda.salida.toUpperCase() === "D",
      ),
    );

    const tieneFotos = fotosDanos.length > 0;

    return tieneDEnChecklist || tieneFotos;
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
              if (soloLectura != null) {
                router.replace("/formatoInsCaja/historico");
              } else {
                router.replace("/");
              }
            }}
          >
            <Text style={globalSt.buttonTitle}>
              {soloLectura != null ? "Histórico" : "Inicio"}
            </Text>
          </Pressable>
        </View>
        <View style={globalSt.container}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
            }}
          >
            <View style={{ flexDirection: "column" }}>
              <View style={{ paddingVertical: 20, width: 250 }}>
                <Text style={{ paddingVertical: 5 }}>Línea transportista:</Text>
                <Dropdown
                  style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                  data={lineas}
                  labelField="nombre"
                  valueField="nombre"
                  value={lineaTrs}
                  onChange={(item) => setLineaTrs(item.nombre)}
                  disable={soloLectura == "true" ? true : false || esModoSalida}
                />
              </View>

              <View style={{ paddingVertical: 20, width: 250 }}>
                <Text style={{ paddingVertical: 5 }}>Auditor de yarda:</Text>
                <TextInput
                  maxLength={50}
                  value={auditor}
                  style={{
                    padding: 3,
                    borderColor: "black",
                    borderWidth: 2,
                    borderStyle: "solid",
                    minHeight: 35,
                  }}
                  onChangeText={setAuditor}
                  readOnly={
                    soloLectura == "true" ? true : false || esModoSalida
                  }
                ></TextInput>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 40 }}>
              <View style={{ flexDirection: "column" }}>
                <View style={{ paddingVertical: 20, width: 100 }}>
                  <Text style={{ paddingVertical: 5 }}>No. de caja:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numCaja}
                    onChangeText={setNumCaja}
                    style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                    readOnly={
                      soloLectura == "true" ? true : false || esModoSalida
                    }
                  />
                </View>

                <View style={{ paddingVertical: 20, width: 100 }}>
                  <Text style={{ paddingVertical: 5 }}>Tipo de caja:</Text>
                  <SelectorTipoC
                    valor={tipoC}
                    onChange={(item) => {
                      setTipoC(item);
                    }}
                    style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                    disabled={
                      soloLectura == "true" ? true : false || esModoSalida
                    }
                  />
                </View>
              </View>

              <View style={{ flexDirection: "column" }}>
                <View style={{ paddingVertical: 20, width: 120 }}>
                  <Text style={{ paddingVertical: 5 }}>Tracto de entrada:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numTractoE}
                    onChangeText={setNumTractoE}
                    style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                    readOnly={
                      soloLectura == "true" ? true : false || esModoSalida
                    }
                  />
                </View>

                <View style={{ paddingVertical: 20, width: 120 }}>
                  <Text style={{ paddingVertical: 5 }}>Tracto de salida:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numTractoS}
                    onChangeText={setNumTractoS}
                    style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                    editable={
                      esModoSalida && soloLectura == "false" ? true : false
                    }
                  />
                </View>
              </View>

              <View style={{ flexDirection: "column" }}>
                <View style={{ paddingVertical: 20, width: 120 }}>
                  <Text style={{ paddingVertical: 5 }}>Recorrido de ejes:</Text>
                  <Pressable
                    onPress={recorrido}
                    style={{
                      padding: 5,
                      borderWidth: 2,
                      borderColor: "black",
                      backgroundColor: `${ejes ? "#88ff8c" : "#ff8888"}`,
                    }}
                    disabled={
                      soloLectura == "true" ? true : false || esModoSalida
                    }
                  >
                    <Text
                      style={{
                        textAlign: "center",
                      }}
                    >
                      {ejes ? "SI" : "NO"}
                    </Text>
                  </Pressable>
                </View>

                <View style={{ paddingVertical: 20, width: 120 }}>
                  <Text style={{ paddingVertical: 5 }}>No. de precinto:</Text>
                  <TextInput
                    maxLength={20}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numPrecinto}
                    onChangeText={setNumPrecinto}
                    style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
                    readOnly={
                      soloLectura == "true" ? true : false || esModoSalida
                    }
                  />
                </View>
              </View>
            </View>
          </View>
        </View>

        {SECCIONES.map((seccion) => (
          <View style={globalSt.container} key={seccion.key}>
            <View style={globalSt.fila}>
              <View
                style={[
                  globalSt.celdaEst,
                  { borderTopColor: "black", borderTopWidth: 2 },
                ]}
              >
                <Text>{seccion.titulo}</Text>
              </View>
              <View
                style={[
                  globalSt.celdaEnt,
                  { borderTopColor: "black", borderTopWidth: 2 },
                ]}
              >
                <Text>ENTRADAS</Text>
              </View>
              <View
                style={[
                  globalSt.celdaSal,
                  { borderTopColor: "black", borderTopWidth: 2 },
                ]}
              >
                <Text>SALIDAS</Text>
              </View>

              {/* {seccion.imagen && (
                <View
                  style={[
                    { position: "absolute", zIndex: 1 },
                    seccion.imgStyle,
                  ]}
                >
                  <Image
                    style={{
                      width: seccion.imgStyle.width,
                      height: seccion.imgStyle.height,
                    }}
                    source={seccion.imagen}
                  />
                </View>
              )} */}
            </View>

            {seccion.items.map((item, index) => (
              <View style={globalSt.fila} key={item}>
                <View style={globalSt.celdaEst}>
                  <Text>{item}</Text>
                </View>
                <SelectorEstado
                  valor={formData[seccion.key][index].entrada}
                  onChange={(nuevo) => {
                    if (!esModoSalida) {
                      actualizarCelda(seccion.key, index, "entrada", nuevo);
                    }
                  }}
                  style={globalSt.celdaEnt}
                  disabled={soloLectura == "true" ? true : false}
                />
                <SelectorEstado
                  valor={formData[seccion.key][index].salida}
                  onChange={(nuevo) => {
                    if (esModoSalida) {
                      actualizarCelda(seccion.key, index, "salida", nuevo);
                    }
                  }}
                  style={globalSt.celdaSal}
                  disabled={soloLectura == "true" ? true : false}
                />
              </View>
            ))}
          </View>
        ))}

        <View style={globalSt.fila}>
          <View style={globalSt.container}>
            <Text style={{ paddingVertical: 2, paddingHorizontal: 10 }}>
              COMENTARIOS DE ENTRADA:
            </Text>
            <TextInput
              ref={inputEntradaRef}
              value={comentEntrada}
              onChangeText={setComentEntrada}
              onFocus={hacerScrollAlFinal}
              numberOfLines={4}
              textAlignVertical="top"
              multiline
              style={{
                borderColor: "black",
                borderWidth: 2,
                width: "100%",
                minHeight: 90,
                padding: 4,
              }}
              editable={!esModoSalida && soloLectura != "true" ? true : false}
            />
          </View>

          <View style={globalSt.container}>
            <Text style={{ paddingVertical: 2, paddingHorizontal: 10 }}>
              COMENTARIOS DE SALIDA:
            </Text>
            <TextInput
              ref={inputSalidaRef}
              value={comentSalida}
              onChangeText={setComentSalida}
              onFocus={hacerScrollAlFinal}
              numberOfLines={4}
              textAlignVertical="top"
              multiline
              style={{
                borderColor: "black",
                borderWidth: 2,
                width: "100%",
                minHeight: 90,
                padding: 4,
              }}
              editable={esModoSalida && soloLectura == "false" ? true : false}
            />
          </View>
        </View>

        {soloLectura != "true" ? (
          <View
            style={{
              width: "50%",
              paddingHorizontal: 20,
              paddingVertical: 70,
              alignSelf: "center",
            }}
          >
            <Button
              title="Guardar Inspección"
              onPress={handleGuardar}
              disabled={loading}
            />
          </View>
        ) : (
          <View></View>
        )}
      </ScrollView>
      {(mLoading || loading) && (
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "center",
  },
  spinner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "#ccc",
    borderTopColor: "#2e5eff",
  },
});
