import { Pressable, Text } from "react-native";

const TIPOS = ["40", "53", "57"] as const;

export function SelectorTipoC({
  valor,
  onChange,
  style,
  readOnly,
}: {
  valor: string;
  onChange: (nuevoValor: string) => void;
  style?: any;
  readOnly?: boolean;
}) {
  const ciclarTipoC = () => {
    const idxActual = TIPOS.indexOf(valor as any);
    const siguiente = TIPOS[(idxActual + 1) % TIPOS.length];
    onChange(siguiente);
  };

  return (
    <Pressable
      onPress={ciclarTipoC}
      style={[
        style,
        {
          justifyContent: "center",
          alignItems: "center",
        },
      ]}
      disabled={readOnly}
    >
      <Text style={{ fontWeight: "bold", fontSize: 16 }}>{valor}</Text>
    </Pressable>
  );
}
