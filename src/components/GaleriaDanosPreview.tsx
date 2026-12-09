import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface GaleriaDanosPreviewProps {
  urls: string[];
  onEliminar: (index: number) => void;
}

export function GaleriaDanosPreview({
  urls,
  onEliminar,
}: GaleriaDanosPreviewProps) {
  if (!urls.length) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.lista}
    >
      {urls.map((url, index) => (
        <View key={`${url}-${index}`} style={styles.tarjeta}>
          <Image
            source={{ uri: url }}
            style={styles.miniatura}
            resizeMode="cover"
          />

          <Pressable
            style={styles.botonEliminar}
            onPress={() => onEliminar(index)}
            accessibilityLabel={`Eliminar foto ${index + 1}`}
          >
            <Text style={styles.textoEliminar}>✕</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: 10,
    paddingVertical: 8,
  },
  tarjeta: {
    width: 96,
    height: 96,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#e2e8f0",
  },
  miniatura: {
    width: "100%",
    height: "100%",
  },
  botonEliminar: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  textoEliminar: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 14,
  },
});
