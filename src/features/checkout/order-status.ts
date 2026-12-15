export function orderStatus(status: string) {
  switch (status) {
    case "pending":
      return "Pendiente";
    case "paid":
      return "Pagado";
    case "cancelled":
      return "Cancelado";
    default:
      return "Sin confirmar";
  }
}

const date = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "America/Santiago" });

export function formatOrderDate(value: Date) {
  return date.format(value);
}
