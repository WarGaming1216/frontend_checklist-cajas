export function formatearFecha(
  fecha: Date | string | null | undefined,
): string {
  if (!fecha) return "--/--/--";

  // Si es un string (como los que regresa SQLite), creamos el objeto Date
  const dateObj = typeof fecha === "string" ? new Date(fecha) : fecha;

  // Validar si es una fecha real/válida en JS
  if (isNaN(dateObj.getTime())) {
    return "--/--/--";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Mexico_City",
  }).format(dateObj);
}
