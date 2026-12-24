import { format, parse, isValid, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export function formatCalendarDate(dateString: string | null | undefined) {
  if (!dateString) return "Fecha no disponible";
  const date = parseISO(dateString);
  if (!isValid(date)) return "Fecha inválida";
  return format(date, "PPPP", { locale: es });
}

export function formatDateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}