import {
  Text,
  View,
  ScrollView,
  TextInput,
  Image,
  Button,
  Pressable,
} from "react-native";
import globalSt from "../../styles/styles";
import { useState } from "react";
import { SelectorEstado } from "@/components/PressableEntSal";

// Definimos las secciones con una clave única (key) que será la misma en tu JSON de PostgreSQL
const SECCIONES = [
  {
    key: "frontal",
    titulo: "ESTRUCTURA FRONTAL",
    imagen: require("../../images/Frente.jpg"),
    imgStyle: { width: 300, height: 300, right: 15, top: 15 },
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
    imagen: require("../../images/Izquierdo.png"),
    imgStyle: { width: 350, height: 120, right: 0, top: 75 },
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
    key: "lateral_der",
    titulo: "ESTRUCTURA LATERAL DERECHA",
    imagen: require("../../images/Derecho.png"),
    imgStyle: { width: 350, height: 120, right: 0, top: 75 },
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
    imagen: null,
    imgStyle: { width: 0, height: 0 },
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
    key: "inferior_sus",
    titulo: "ESTRUCTURA INFERIOR Y SUSPENSIÓN",
    imagen: require("../../images/Inferior.png"),
    imgStyle: { width: 266, height: 171, right: 35, top: 10 },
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
    imagen: null,
    imgStyle: { width: 0, height: 0 },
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

export default function Caja() {
  const [audit, setAudit] = useState("");
  const [numCaja, setNumCaja] = useState("");
  const [comentEntrada, setComentEntrada] = useState("");
  const [comentSalida, setComentSalida] = useState("");
  const [ejes, setEjes] = useState(true);

  // Un solo estado para las 80 entradas (40 pares entrada/salida)
  const [formData, setFormData] =
    useState<EstadoFormulario>(crearEstadoInicial);

  // Función única que actualiza cualquier celda de cualquier sección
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

  // Payload listo para enviar a tu API / PostgreSQL
  const handleGuardar = () => {
    const payloadSQL = {
      numero_caja: numCaja,
      auditor_yarda: audit,
      comentarios: {
        entrada: comentEntrada,
        salida: comentSalida,
      },
      // Esto va directo a tu columna JSONB en PostgreSQL
      inspeccion: formData,
    };

    console.log(
      "Listo para enviar a PostgreSQL:",
      JSON.stringify(payloadSQL, null, 2),
    );
    // fetch('https://tu-api.com/inspecciones', { method: 'POST', body: JSON.stringify(payloadSQL) })
  };

  function recorrido() {
    ejes ? setEjes(false) : setEjes(true);
  }

  return (
    <ScrollView>
      {/* Cabecera: Número de caja y Auditor */}
      <View style={globalSt.container}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-evenly",
          }}
        >
          <View style={{ paddingVertical: 20, width: 250 }}>
            <Text style={{ paddingVertical: 5 }}>Línea transportista:</Text>
            <TextInput
              inputMode="numeric"
              keyboardType="numeric"
              value={numCaja}
              onChangeText={setNumCaja}
              style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
            />
          </View>

          <View style={{ paddingVertical: 20, width: 100 }}>
            <Text style={{ paddingVertical: 5 }}>No. de caja:</Text>
            <TextInput
              inputMode="numeric"
              keyboardType="numeric"
              value={numCaja}
              onChangeText={setNumCaja}
              style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
            />
          </View>

          <View style={{ paddingVertical: 20, width: 100 }}>
            <Text style={{ paddingVertical: 5 }}>No. económico:</Text>
            <TextInput
              value={audit}
              onChangeText={setAudit}
              style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
            />
          </View>

          <View style={{ paddingVertical: 20, width: 90 }}>
            <Text style={{ paddingVertical: 5 }}>Tipo de caja:</Text>
            <TextInput
              value={audit}
              onChangeText={setAudit}
              style={{ borderWidth: 2, borderColor: "black", padding: 5 }}
            />
          </View>

          <View style={{ paddingVertical: 20, width: 110 }}>
            <Text style={{ paddingVertical: 5 }}>Recorrido de ejes:</Text>
            <Pressable
              onPress={recorrido}
              style={{
                padding: 5,
                borderWidth: 2,
                borderColor: "black",
                backgroundColor: `${ejes ? "#88ff8c" : "#ff8888"}`,
              }}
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
        </View>
      </View>

      {/* Renderizado dinámico de las 6 secciones (elimina 200 líneas repetidas) */}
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

            {seccion.imagen && (
              <View
                style={[{ position: "absolute", zIndex: 1 }, seccion.imgStyle]}
              >
                <Image
                  style={{
                    width: seccion.imgStyle.width,
                    height: seccion.imgStyle.height,
                  }}
                  source={seccion.imagen}
                />
              </View>
            )}
          </View>

          {seccion.items.map((item, index) => (
            <View style={globalSt.fila} key={item}>
              <View style={globalSt.celdaEst}>
                <Text>{item}</Text>
              </View>
              <SelectorEstado
                valor={formData[seccion.key][index].entrada}
                onChange={(nuevo) =>
                  actualizarCelda(seccion.key, index, "entrada", nuevo)
                }
                style={globalSt.celdaEnt}
              />
              <SelectorEstado
                valor={formData[seccion.key][index].salida}
                onChange={(nuevo) =>
                  actualizarCelda(seccion.key, index, "salida", nuevo)
                }
                style={globalSt.celdaSal}
              />
            </View>
          ))}
        </View>
      ))}

      {/* Comentarios finales */}
      <View style={globalSt.fila}>
        <View style={globalSt.container}>
          <Text style={{ paddingVertical: 2, paddingHorizontal: 10 }}>
            COMENTARIOS DE ENTRADA:
          </Text>
          <TextInput
            value={comentEntrada}
            onChangeText={setComentEntrada}
            numberOfLines={4}
            multiline
            style={{
              borderColor: "black",
              borderWidth: 2,
              width: 400,
              padding: 4,
            }}
          />
        </View>
        <View style={globalSt.container}>
          <Text style={{ paddingVertical: 2, paddingHorizontal: 10 }}>
            COMENTARIOS DE SALIDA:
          </Text>
          <TextInput
            value={comentSalida}
            onChangeText={setComentSalida}
            numberOfLines={4}
            multiline
            style={{
              borderColor: "black",
              borderWidth: 2,
              width: 400,
              padding: 4,
            }}
          />
        </View>
      </View>

      <View style={{ padding: 20 }}>
        <Button title="Guardar Inspección" onPress={handleGuardar} />
      </View>
    </ScrollView>
  );
}
