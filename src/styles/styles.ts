import { StyleSheet } from "react-native";

const globalSt = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    marginTop: 20,
    marginHorizontal: 40,
    padding: 20,
  },
  menu: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  boton: {
    borderWidth: 2,
    borderStyle: "solid",
    marginHorizontal: 10,
    padding: 2,
    width: "15%",
    alignItems: "center",
  },
  inputs: {
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: "black",
    width: "20%",
  },
  // Tabla
  fila: {
    flex: 1,
    display: "flex",
    flexDirection: "row",
  },
  celdaEst: {
    padding: 5,
    width: "35%",
    borderBottomColor: "black",
    borderBottomWidth: 2,
    borderLeftColor: "black",
    borderLeftWidth: 2,
  },
  celdaEnt: {
    padding: 5,
    width: "90",
    alignItems: "center",
    borderBottomColor: "black",
    borderBottomWidth: 2,
    borderLeftColor: "black",
    borderLeftWidth: 2,
  },
  celdaSal: {
    padding: 5,
    width: "90",
    alignItems: "center",
    borderBottomColor: "black",
    borderBottomWidth: 2,
    borderLeftColor: "black",
    borderLeftWidth: 2,
    borderRightColor: "color",
    borderRightWidth: 2,
  },
  // Modal de Selección
  selector: {
    borderWidth: 1,
    borderColor: "rgba(143, 99, 225, 0.40)",
    borderRadius: 8,
    padding: 12,
  },
  placeholder: {
    color: "#999",
  },
  textoSeleccionado: {
    color: "#111A44",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContentDark: {
    backgroundColor: "#1F2E70",
    borderRadius: 12,
    padding: 20,
    width: "80%",
    maxWidth: 300,
  },
  modalContentLight: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    width: "80%",
    maxWidth: 300,
  },
  modalTituloDark: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffffff",
  },
  modalTituloLight: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#ffffff",
  },
  opcion: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  opcionSeleccionada: {
    borderRadius: 5,
    backgroundColor: "#9191a7",
  },
  textoOpcionDark: {
    fontSize: 16,
    color: "#ffffff",
  },
  textoOpcionLight: {
    fontSize: 16,
    color: "#111A44",
  },
  textoOpcionSeleccionada: {
    color: "#16235C",
    fontWeight: "500",
  },
  botonCerrar: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  textoCerrar: {
    color: "#9063E1",
    fontSize: 16,
    fontWeight: "600",
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    minHeight: 82,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    gap: 16,
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
});

export default globalSt;
