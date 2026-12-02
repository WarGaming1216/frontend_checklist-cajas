import { Pressable, Text } from "react-native";

const TIPOS = ["40", "53", "57"] as const;

export function SelectorTipoC({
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
      disabled={disabled}
    >
      <Text style={{ fontWeight: "bold", fontSize: 16 }}>{valor}</Text>
    </Pressable>
  );
}
