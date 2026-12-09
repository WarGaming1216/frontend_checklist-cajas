import { CamaraDanosModal } from "@/components/CamaraDanosModal";
import { GaleriaDanosPreview } from "@/components/GaleriaDanosPreview";
import { SelectorEstado } from "@/components/PressableEntSal";
import { SelectorTipoC } from "@/components/PressableTipoC";
import Spinner from "@/components/Spinner";
import SwitchExcepcion from "@/components/Switch";
import { File, Paths } from "expo-file-system";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { FileText, Plus } from "lucide-react-native";
import { ComponentRef, useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import globalSt from "../../styles/styles";

const missingComp = (contenido: string) => {
  Alert.alert("Revisa datos faltantes", contenido, [{ text: "Ok" }]);
};

const successful = (contenido: string) => {
  Alert.alert("Operación exitosa", contenido, [{ text: "Ok" }]);
};

const errorMessage = (contenido: string) => {
  Alert.alert("Ocurrió un error", contenido, [{ text: "Ok" }]);
};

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

interface FotoDano {
  url: string;
  public_id?: string;
  seccionKey: SeccionKey;
  itemNombre: string;
  momento: "entrada" | "salida";
}

interface ObjetivoFoto {
  seccionKey: SeccionKey;
  itemNombre: string;
  momento: "entrada" | "salida";
}

interface EntradaPendiente {
  id: number;
  numero_caja: string;
  creado_en: string;
  auditor_yarda?: string;
  numero_economico?: string;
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

export default function Caja() {
  const { id, estado } = useLocalSearchParams<{
    id?: string;
    estado?: string;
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
  const [salida, setSalida] = useState("");
  const [hayExcepcion, setHayExcepcion] = useState(false);
  const [excepcion, setExcepcion] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mLoading, setMLoading] = useState(false);
  const [pendientesCaja, setPendientesCaja] = useState<EntradaPendiente[]>([]);

  const router = useRouter();
  const esModoSalida = Boolean(estado == "salida");

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const inputEntradaRef = useRef<ComponentRef<typeof TextInput>>(null);
  const inputSalidaRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [fotosDanos, setFotosDanos] = useState<FotoDano[]>([]);
  const [camaraVisible, setCamaraVisible] = useState(false);
  const urlsPreview = fotosDanos.map((f) => f.url);
  const [objetivoFoto, setObjetivoFoto] = useState<ObjetivoFoto | null>(null);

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
    const hayDanos = evaluarDanos(
      formData,
      fotosDanos.map((f) => f.url),
    );
    try {
      if (auditor.trim() == "") {
        missingComp("No hay un auditor asignado al checklist.");
        hacerScrollAlInicio();
        return;
      }

      if (
        numCaja.trim() == "" ||
        numTractoE.trim() == "" ||
        numPrecinto.trim() == ""
      ) {
        missingComp("Revisa los datos de caja, tracto o precinto.");
        hacerScrollAlInicio();
        return;
      }

      if (esModoSalida && numTractoS.trim() == "") {
        missingComp("Agrega el número de tracto de salida.");
        hacerScrollAlInicio();
        return;
      }

      if (esModoSalida && salida.trim() == "") {
        missingComp("Agrega el auditor de salida.");
        hacerScrollAlInicio();
        return;
      }

      setLoading(true);
      if (loading) {
        setMLoading(true);
      }

      const url = esModoSalida
        ? `${API_URL}/api/inspecciones/${id}`
        : estado == "editar"
          ? `${API_URL}/api/inspecciones/${id}/editar`
          : `${API_URL}/api/inspecciones`;

      const method = esModoSalida || estado == "editar" ? "PUT" : "POST";

      const bodyPayload = esModoSalida
        ? {
            numero_economico_s: numTractoS,
            comentarios_salida: comentSalida,
            firma_op_s: null,
            firma_ay_s: null,
            imagen_danos: fotosDanos,
            imagen_conductor: null,
            danos: hayDanos,
            inspeccion: formData,
            salida_por: salida,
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
            imagen_danos: fotosDanos,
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

      hacerScrollAlInicio();

      if (!response.ok) {
        const detalleTexto = Array.isArray(result.detail)
          ? result.detail
              .map((err: any) => `${err.loc?.join(".")}: ${err.msg}`)
              .join("\n")
          : result.detail || "Error en el servidor";
        throw new Error(detalleTexto);
      }

      successful(
        `Inspección #${result.id} guardada (Daños: ${hayDanos ? "SÍ" : "NO"})`,
      );

      if (esModoSalida || estado == "editar") {
        router.replace("/formatoInsCaja/historico");
      } else {
        setAuditor("");
        setNumCaja("");
        setNumTractoE("");
        setNumPrecinto("");
        setLineaTrs("Flota interna");
        setTipoC("40");
        setEjes(true);
        setFotosDanos([]);
        setComentEntrada("");
        setFormData(crearEstadoInicial());
      }
    } catch (error: any) {
      errorMessage(`Error al conectar: ${error?.message ?? String(error)}`);
    }
  };

  const handleEliminarFoto = async (indexAEliminar: number) => {
    Alert.alert(
      "Borrar imagen",
      "¿Está seguro de que quiere borrar esa imagen?",
      [
        { text: "Cancelar" },
        {
          text: "Ok",
          onPress: async () => {
            const objetivo = fotosDanos[indexAEliminar];
            setFotosDanos((prev) =>
              prev.filter((_, idx) => idx !== indexAEliminar),
            );

            if (objetivo?.public_id) {
              try {
                await fetch(`${API_URL}/api/uploads/dano/eliminar`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ public_id: objetivo.public_id }),
                });
              } catch {
                // Si falla la red al borrar en la nube, ya salió de la inspección actual
              }
            }
          },
        },
      ],
    );
  };

  function arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  const handleExportarPdf = async (inspeccionId: string | undefined) => {
    if (!inspeccionId) return;

    try {
      const response = await fetch(
        `${API_URL}/api/inspecciones/${inspeccionId}/pdf`,
      );
      if (!response.ok) {
        throw new Error("No se pudo generar el PDF.");
      }

      const buffer = await response.arrayBuffer();
      const base64Data = arrayBufferToBase64(buffer);

      const archivoPdf = new File(
        Paths.document,
        `inspeccion_${inspeccionId}.pdf`,
      );
      archivoPdf.write(base64Data, { encoding: "base64" });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(archivoPdf.uri, {
          mimeType: "application/pdf",
          dialogTitle: `Reporte de inspección #${inspeccionId}`,
        });
      } else {
        Alert.alert("PDF generado", `Guardado en: ${archivoPdf.uri}`);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Error al exportar el PDF.");
    }
  };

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
        setSalida(data.salida_por ?? "");

        const rawDanos = Array.isArray(data.imagen_danos)
          ? data.imagen_danos
          : [];

        const fotosCargadas: FotoDano[] = rawDanos
          .map((item: any) => {
            if (typeof item === "string") {
              return { url: item };
            }
            if (
              item &&
              typeof item === "object" &&
              typeof item.url === "string"
            ) {
              return {
                url: item.url,
                public_id: item.public_id,
                seccionKey: (item.seccionKey as SeccionKey) || "frontal",
                itemNombre: item.itemNombre || "General",
                momento: item.momento === "salida" ? "salida" : "entrada",
              };
            }
            return null;
          })
          .filter((item: FotoDano): item is FotoDano => Boolean(item?.url));

        setFotosDanos(fotosCargadas);

        if (data.inspeccion) {
          setFormData(data.inspeccion);
        }
      } catch (error: any) {
        errorMessage(`Error al cargar: ${error.message}`);
      }
    };

    cargarInspeccion();
  }, [id]);

  useEffect(() => {
    const cajaLimpia = numCaja.trim();
    if (!cajaLimpia || estado === "reporte" || esModoSalida) {
      setPendientesCaja([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ caja: cajaLimpia });
        const res = await fetch(
          `${API_URL}/api/inspecciones/entrada-pendiente?${params.toString()}`,
        );

        if (!res.ok) {
          throw new Error("No se pudo verificar el número de caja.");
        }

        const data: {
          existe: boolean;
          pendientes?: EntradaPendiente[];
        } = await res.json();

        if (data.existe && data.pendientes?.length) {
          setPendientesCaja(data.pendientes);
        } else {
          setPendientesCaja([]);
        }
      } catch (error: any) {
        errorMessage(`Error al verificar la caja: ${error.message}`);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [numCaja, estado, esModoSalida]);

  const hacerScrollAlFinal = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const hacerScrollAlInicio = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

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
              if (estado) {
                router.replace("/formatoInsCaja/historico");
              } else {
                router.replace("/");
              }
            }}
          >
            <Text style={globalSt.buttonTitle}>
              {estado ? "Histórico" : "Inicio"}
            </Text>
          </Pressable>
        </View>

        {hayExcepcion && (
          <View
            style={{
              position: "absolute",
              zIndex: 2,
              top: 10,
              right: 10,
              justifyContent: "center",
            }}
          >
            <SwitchExcepcion
              visible={hayExcepcion}
              value={excepcion}
              onToggle={() => setExcepcion((prev) => !prev)}
            />
          </View>
        )}

        {estado == "reporte" && (
          <View style={globalSt.botonExportar}>
            <Pressable
              style={globalSt.exportButton}
              onPress={() => {
                handleExportarPdf(id);
              }}
            >
              <FileText color={"white"} />
            </Pressable>
          </View>
        )}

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
                  disable={estado == "salida" || estado == "reporte"}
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
                  readOnly={estado ? true : false}
                />
              </View>

              {(estado == "salida" || estado == "reporte") && (
                <View style={{ paddingVertical: 20, width: 250 }}>
                  <Text style={{ paddingVertical: 5 }}>
                    Auditor de yarda de salida:
                  </Text>
                  <TextInput
                    maxLength={50}
                    value={salida}
                    style={{
                      padding: 3,
                      borderColor: "black",
                      borderWidth: 2,
                      borderStyle: "solid",
                      minHeight: 35,
                    }}
                    onChangeText={setSalida}
                    readOnly={estado == "reporte"}
                  />
                </View>
              )}
            </View>

            <View style={globalSt.contenedorCaja}>
              <View style={globalSt.filaCaja}>
                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>No. de caja:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numCaja}
                    onChangeText={setNumCaja}
                    style={globalSt.inputsCaja}
                    readOnly={estado ? true : false}
                  />
                </View>

                {pendientesCaja.length > 0 && !estado && !esModoSalida && (
                  <View
                    style={{
                      marginTop: 8,
                      padding: 10,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: "#fecaca",
                      backgroundColor: "#fef2f2",
                      gap: 8,
                    }}
                  >
                    <Text style={{ fontWeight: "700", color: "#991b1b" }}>
                      Entradas sin salida
                    </Text>

                    {pendientesCaja.map((item) => (
                      <View
                        key={item.id}
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          paddingVertical: 4,
                          borderTopWidth: 1,
                          borderTopColor: "#fee2e2",
                        }}
                      >
                        <Text style={{ color: "#7f1d1d", fontSize: 13 }}>
                          ID #{item.id}{" "}
                          {item.numero_economico
                            ? `• Tracto ${item.numero_economico}`
                            : ""}
                        </Text>
                      </View>
                    ))}

                    <Pressable
                      style={{ alignSelf: "flex-start", paddingTop: 2 }}
                      onPress={() => {
                        router.replace({
                          pathname: "/formatoInsCaja/historico",
                          params: { caja: numCaja.trim() },
                        });
                      }}
                    >
                      <Text
                        style={{
                          color: "#1d4ed8",
                          fontWeight: "600",
                          fontSize: 13,
                        }}
                      >
                        Buscar en histórico
                      </Text>
                    </Pressable>
                  </View>
                )}

                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>Tipo de caja:</Text>
                  <SelectorTipoC
                    valor={tipoC}
                    onChange={(item) => {
                      setTipoC(item);
                    }}
                    style={globalSt.inputsCaja}
                    readOnly={estado == "salida" || estado == "reporte"}
                  />
                </View>
              </View>

              <View style={globalSt.filaCaja}>
                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>Tracto Entrada:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numTractoE}
                    onChangeText={setNumTractoE}
                    style={globalSt.inputsCaja}
                    readOnly={estado ? true : false}
                  />
                </View>

                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>Tracto Salida:</Text>
                  <TextInput
                    maxLength={6}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numTractoS}
                    onChangeText={setNumTractoS}
                    style={globalSt.inputsCaja}
                    readOnly={!estado || estado != "salida"}
                  />
                </View>
              </View>

              <View style={globalSt.filaCaja}>
                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>Recorrido de ejes:</Text>
                  <Pressable
                    onPress={() => setEjes((prev) => !prev)}
                    style={[
                      globalSt.inputsCaja,
                      {
                        backgroundColor: `${ejes ? "#88ff8c" : "#ff8888"}`,
                      },
                    ]}
                    disabled={estado ? true : false}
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

                <View style={globalSt.espacioCaja}>
                  <Text style={globalSt.labelCaja}>No. de precinto:</Text>
                  <TextInput
                    maxLength={20}
                    inputMode="numeric"
                    keyboardType="numeric"
                    value={numPrecinto}
                    onChangeText={setNumPrecinto}
                    style={globalSt.inputsCaja}
                    readOnly={estado ? true : false}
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
                  {
                    borderTopColor: "black",
                    borderTopWidth: 2,
                    borderRightWidth: estado === "reporte" ? 2 : 0,
                    borderRightColor: estado === "reporte" ? "black" : "",
                  },
                ]}
              >
                <Text>SALIDAS</Text>
              </View>

              {estado !== "reporte" && (
                <View
                  style={{
                    padding: 5,
                    width: "12%",
                    alignItems: "center",
                    borderBottomColor: "#0f172a",
                    borderBottomWidth: 2,
                    borderLeftColor: "#0f172a",
                    borderLeftWidth: 2,
                    borderRightColor: "#0f172a",
                    borderRightWidth: 2,
                    borderTopColor: "#0f172a",
                    borderTopWidth: 2,
                  }}
                >
                  <Text>IMAGEN</Text>
                </View>
              )}
            </View>

            {seccion.items.map((item, index) => {
              const momentosIgnorados = ["B", "N/A", ""];
              const entVal = (formData[seccion.key][index].entrada || "")
                .trim()
                .toUpperCase();
              const salVal = (formData[seccion.key][index].salida || "")
                .trim()
                .toUpperCase();

              const tieneEntDistinto = !momentosIgnorados.includes(entVal);
              const tieneSalDistinto = !momentosIgnorados.includes(salVal);
              const mostrarPlus = tieneEntDistinto || tieneSalDistinto;
              const fotosDelElemento = fotosDanos.filter(
                (f) => f.seccionKey === seccion.key && f.itemNombre === item,
              );
              return (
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
                    disabled={estado == "reporte" ? true : false}
                  />
                  <SelectorEstado
                    valor={formData[seccion.key][index].salida}
                    onChange={(nuevo) => {
                      if (esModoSalida) {
                        actualizarCelda(seccion.key, index, "salida", nuevo);
                      }
                    }}
                    style={[
                      globalSt.celdaSal,
                      {
                        borderRightWidth: estado === "reporte" ? 2 : 0,
                        borderRightColor: estado === "reporte" ? "black" : "",
                      },
                    ]}
                    disabled={estado == "reporte" ? true : false}
                  />
                  {estado !== "reporte" && (
                    <View style={globalSt.celdaImg}>
                      {mostrarPlus && (
                        <Pressable
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 5,
                          }}
                          onPress={() => {
                            setObjetivoFoto({
                              seccionKey: seccion.key,
                              itemNombre: item,
                              momento:
                                esModoSalida && tieneSalDistinto
                                  ? "salida"
                                  : "entrada",
                            });
                            setCamaraVisible(true);
                          }}
                        >
                          <Plus color={"green"} />
                          <Text>({fotosDelElemento.length})</Text>
                        </Pressable>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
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
              readOnly={estado == "salida" || estado == "reporte"}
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
              readOnly={estado != "salida"}
            />
          </View>
        </View>

        {fotosDanos.length > 0 && (
          <View style={globalSt.fila}>
            <View style={globalSt.container}>
              <GaleriaDanosPreview
                urls={urlsPreview}
                onEliminar={handleEliminarFoto}
              />
            </View>
          </View>
        )}

        {estado != "reporte" ? (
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
        ) : undefined}
      </ScrollView>
      {(mLoading || loading) && <Spinner />}
      <CamaraDanosModal
        visible={camaraVisible}
        apiUrl={API_URL}
        onClose={() => {
          setCamaraVisible(false);
          setObjetivoFoto(null);
        }}
        onFotoSubida={(foto) => {
          setFotosDanos((prev) => [
            ...prev,
            {
              ...foto,
              seccionKey: objetivoFoto?.seccionKey ?? "frontal",
              itemNombre: objetivoFoto?.itemNombre ?? "General",
              momento:
                objetivoFoto?.momento ?? (esModoSalida ? "salida" : "entrada"),
            },
          ]);
          setObjetivoFoto(null);
        }}
      />
    </KeyboardAvoidingView>
  );
}
