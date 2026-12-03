import { Pressable, Text } from "react-native";

const ESTADOS = ["B", "M", "R", "H", "N/A", "D"] as const;

const COLORES: Record<string, string> = {
  B: "#d4edda", // Verde suave
  M: "#f8d7da", // Rojo suave
  R: "#fff3cd", // Amarillo suave
  H: "#d4d7ed",
  "N/A": "#ffff",
  D: "#fc6e7a", // Rojo
};

export function SelectorEstado({
  valor,
  onChange,
  style,
  disabled,
}: {
  valor: string;
  onChange: (nuevoValor: string) => void;
  style?: any;
  disabled?: boolean;
}) {
  const ciclarEstado = () => {
    const idxActual = ESTADOS.indexOf(valor as any);
    const siguiente = ESTADOS[(idxActual + 1) % ESTADOS.length];
    onChange(siguiente);
  };

  return (
    <Pressable
      onPress={ciclarEstado}
      style={[
        style,
        {
          backgroundColor: COLORES[valor] ?? "#eee",
          justifyContent: "center",
          alignItems: "center",
        },
      ]}
      disabled={disabled}
    >
      <Text style={{ fontWeight: "bold", fontSize: 16 }}>{valor}</Text>
    </Pressable>
  );
}
