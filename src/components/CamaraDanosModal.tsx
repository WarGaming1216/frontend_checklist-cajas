import { CameraView, useCameraPermissions } from "expo-camera";
import { File } from "expo-file-system";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export interface FotoSubidaResultado {
  url: string;
  public_id?: string;
}

interface CamaraDanosModalProps {
  visible: boolean;
  apiUrl: string;
  onClose: () => void;
  onFotoSubida: (foto: FotoSubidaResultado) => void;
}

export function CamaraDanosModal({
  visible,
  apiUrl,
  onClose,
  onFotoSubida,
}: CamaraDanosModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [tomandoFoto, setTomandoFoto] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const subirFotoDirecto = async (uri: string) => {
    setSubiendo(true);
    try {
      const archivo = new File(uri);
      const formData = new FormData();
      formData.append("file", archivo as any);

      const response = await fetch(`${apiUrl}/api/cloudinary/upload-dano`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "No se pudo subir la foto.");
      }

      if (data.url) {
        onFotoSubida({ url: data.url, public_id: data.public_id });
        onClose();
      } else {
        throw new Error("El servidor no devolvió la URL de la imagen.");
      }
    } catch (error: any) {
      Alert.alert("Error al subir", error?.message || "Revisa la conexión.");
    } finally {
      setSubiendo(false);
    }
  };

  const handleTomarFoto = async () => {
    if (!cameraRef.current || tomandoFoto || subiendo) return;

    setTomandoFoto(true);
    try {
      const foto = await cameraRef.current.takePictureAsync({
        quality: 0.5,
      });

      if (foto?.uri) {
        await subirFotoDirecto(foto.uri);
      }
    } catch (error: any) {
      Alert.alert("Error de cámara", error?.message || "No se pudo capturar.");
    } finally {
      setTomandoFoto(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {!permission ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        ) : !permission.granted ? (
          <View style={styles.centrado}>
            <Text style={styles.textoPermiso}>
              Se necesita permiso de cámara para tomar fotos de daños.
            </Text>
            <Pressable style={styles.botonPrimario} onPress={requestPermission}>
              <Text style={styles.textoBoton}>Permitir cámara</Text>
            </Pressable>
            <Pressable style={styles.botonSecundario} onPress={onClose}>
              <Text style={styles.textoBoton}>Cancelar</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraView ref={cameraRef} style={styles.camera} facing="back" />

            <View style={styles.controles}>
              <Pressable
                style={styles.botonSecundario}
                onPress={onClose}
                disabled={subiendo || tomandoFoto}
              >
                <Text style={styles.textoBoton}>Cerrar</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.botonCapturar,
                  (subiendo || tomandoFoto) && { opacity: 0.6 },
                ]}
                onPress={handleTomarFoto}
                disabled={subiendo || tomandoFoto}
              >
                {subiendo || tomandoFoto ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.textoBoton}>Tomar y subir</Text>
                )}
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    flex: 1,
  },
  centrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
  },
  textoPermiso: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
  },
  controles: {
    position: "absolute",
    bottom: 32,
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  botonCapturar: {
    flex: 1,
    backgroundColor: "#16a34a",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  botonPrimario: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  botonSecundario: {
    backgroundColor: "#334155",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
  },
  textoBoton: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});
