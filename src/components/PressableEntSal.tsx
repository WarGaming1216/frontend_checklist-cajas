import { Pressable, Text } from "react-native";

const ESTADOS = ["B", "N/A", "R", "D", "M", "H", "P", "C"] as const;

const COLORES: Record<string, string> = {
  B: "#c8f2d4", // Verde menta
  "N/A": "#dce1e7", // Gris azulado
  R: "#ffe699", // Amarillo cálido
  D: "#ff9e9e", // Rojo coral claro
  M: "#f0a6ff", // Magenta / lila rosado
  H: "#bdd7ff", // Azul cielo
  P: "#bfeff2", // Turquesa / cian suave
  C: "#d4c4fb", // Lavanda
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
