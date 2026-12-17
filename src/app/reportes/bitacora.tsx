import { formatearFecha } from "@/components/formatearFecha";
import Spinner from "@/components/Spinner";
import globalSt from "@/styles/styles";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { ComponentRef, useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

interface Bitacora {
  evento: string;
  creado_el: string;
  creado_por: string;
  estado_anterior: InspeccionResumen;
}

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

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.88.206:8000";

export default function Bitacora() {
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [bitacora, setBitacora] = useState<Bitacora[]>([]);
  const [pagina, setPagina] = useState("1");
  const [paginaF, setPaginaF] = useState("1");
  const [tieneAnterior, setTieneAnterior] = useState(false);
  const [tieneSiguiente, setTieneSiguiente] = useState(false);
  const [total, setTotal] = useState("");
  const [cargando, setCargando] = useState(true);
  const limite = 20;

  const hacerScrollAlFinal = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  };

  const hacerScrollAlInicio = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  function obtenerRuta(salida: string) {
    return salida == "null" ? "reporte" : "editar";
  }

  useEffect(() => {
    const reporte = async () => {
      try {
        const params = new URLSearchParams({
          pagina: pagina,
          limite: `${limite}`,
        });

        const res = await fetch(`${API_URL}/api/bitacora?${params.toString()}`);

        if (!res.ok) {
          Alert.alert(
            "Error de datos",
            "Ocurrió un error al traer los datos de la tabla.",
          );
        }

        const data = await res.json();

        setBitacora(data.items);
        setTotal(data.total);
        setPaginaF(data.total_paginas);
        setTieneAnterior(data.tiene_anterior);
        setTieneSiguiente(data.tiene_siguiente);
        setCargando(false);
      } catch (error) {
        Alert.alert(
          "Error de carga",
          "Ocurrió un error en la conexión a la base de datos.",
        );
      }
    };
    reporte();
  }, [pagina]);

  function obtenerColor(item: string) {
    switch (item) {
      case "ENTRADA":
        return "#ff6969";
      case "SALIDA":
        return "#6eff4e";
      case "EDITAR":
        return "#4e4eff";
    }
  }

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
        {!cargando && (
          <View>
            <View style={globalSt.botonInicio}>
              <Pressable
                style={globalSt.menuButton}
                onPress={() => {
                  router.replace("/");
                }}
              >
                <Text style={globalSt.buttonTitle}>Inicio</Text>
              </Pressable>
            </View>

            <View style={[globalSt.container, { alignItems: "center" }]}>
              <View style={globalSt.fila}>
                <View
                  style={[
                    globalSt.celdaEnt,
                    {
                      borderTopWidth: 2,
                      borderTopColor: "black",
                      borderTopLeftRadius: 20,
                    },
                  ]}
                >
                  <Text>EVENTO</Text>
                </View>
                <View
                  style={[
                    globalSt.celdaEnt,
                    { borderTopWidth: 2, borderTopColor: "black" },
                  ]}
                >
                  <Text>CREADO POR</Text>
                </View>
                <View
                  style={[
                    globalSt.celdaEnt,
                    { borderTopWidth: 2, borderTopColor: "black" },
                  ]}
                >
                  <Text>CREADO EL</Text>
                </View>
                <View
                  style={[
                    globalSt.celdaEnt,
                    {
                      borderTopWidth: 2,
                      borderTopColor: "black",
                      borderRightWidth: 2,
                      borderRightColor: "black",
                      borderTopRightRadius: 20,
                    },
                  ]}
                >
                  <Text>ESTADO ANTERIOR</Text>
                </View>
              </View>
              {bitacora ? (
                bitacora.map((item, index) => (
                  <View key={index} style={globalSt.fila}>
                    <View
                      style={[
                        globalSt.celdaEnt,
                        {
                          backgroundColor: obtenerColor(item.evento),
                          borderBottomLeftRadius:
                            index == bitacora.length - 1 ? 20 : 0,
                        },
                      ]}
                    >
                      <Text>{item.evento}</Text>
                    </View>
                    <View style={globalSt.celdaEnt}>
                      <Text>{item.creado_por}</Text>
                    </View>
                    <View style={globalSt.celdaEnt}>
                      <Text>{formatearFecha(item.creado_el)}</Text>
                    </View>
                    <View
                      style={[
                        globalSt.celdaEnt,
                        {
                          borderRightWidth: 2,
                          borderRightColor: "black",
                          borderBottomRightRadius:
                            index == bitacora.length - 1 ? 20 : 0,
                        },
                      ]}
                    >
                      {item.estado_anterior != null ? (
                        <Pressable
                          onPress={() => {
                            router.replace({
                              pathname: "/formatoInsCaja/caja",
                              params: {
                                id: item.estado_anterior.id,
                                estado: obtenerRuta(
                                  item.estado_anterior.editado_en ?? "null",
                                ),
                              },
                            });
                          }}
                        >
                          <Text
                            style={{
                              color: "blue",
                              textDecorationLine: "underline",
                            }}
                          >
                            {item.estado_anterior.numero_caja}
                          </Text>
                        </Pressable>
                      ) : (
                        <Text>N/A</Text>
                      )}
                    </View>
                  </View>
                ))
              ) : (
                <View>
                  <Text>No hay registros en la bitácora.</Text>
                </View>
              )}
            </View>
            <View
              style={{
                flex: 1,
                justifyContent: "flex-end",
                flexDirection: "row",
                alignItems: "center",
                marginRight: "15%",
                gap: 40,
              }}
            >
              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable
                  style={[!tieneAnterior ? globalSt.editButtonDisabled : ""]}
                  disabled={!tieneAnterior}
                >
                  <ChevronLeft />
                </Pressable>
                <Text>{pagina}</Text>
                <Pressable
                  style={[!tieneAnterior ? globalSt.editButtonDisabled : ""]}
                  disabled={!tieneSiguiente}
                >
                  <ChevronRight />
                </Pressable>
              </View>
              <View>
                <Text>{total} registros.</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      {cargando && <Spinner />}
    </KeyboardAvoidingView>
  );
}
