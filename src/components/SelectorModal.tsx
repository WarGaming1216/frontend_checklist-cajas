import globalSt from "@/styles/styles";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface SelectorModalProps {
  visible: boolean;
  onClose: () => void;
  titulo: string;
  opciones: string[];
  valorSeleccionado: string;
  onSeleccionar: (opcion: string) => void;
}

export default function SelectorModal({
  visible,
  onClose,
  titulo,
  opciones,
  valorSeleccionado,
  onSeleccionar,
}: SelectorModalProps) {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={globalSt.modalOverlay}>
        <View style={globalSt.modalContentDark}>
          <Text style={globalSt.modalTituloDark}>{titulo}</Text>

          {opciones.map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[
                globalSt.opcion,
                valorSeleccionado === opcion && globalSt.opcionSeleccionada,
              ]}
              onPress={() => {
                onSeleccionar(opcion);
                onClose();
              }}
            >
              <Text
                style={[
                  globalSt.textoOpcionDark,
                  valorSeleccionado === opcion &&
                    globalSt.textoOpcionSeleccionada,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={globalSt.botonCerrar} onPress={onClose}>
            <Text style={globalSt.textoCerrar}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
