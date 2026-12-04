const MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const MONTHS_LONG = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** Fecha de hoy en formato YYYY-MM-DD (hora local, no UTC). */
export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Mes actual en formato YYYY-MM. */
export function currentMonth(): string {
  return todayISO().slice(0, 7);
}

export function monthFromDate(date: string): string {
  return date.slice(0, 7);
}

/** Suma (o resta) meses a un string YYYY-MM. */
export function addMonths(month: string, delta: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const date = new Date(year ?? 2000, (monthNumber ?? 1) - 1 + delta, 1);
  return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
}

export function formatMonth(
  month: string,
  style: "long" | "short" = "long",
): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const index = (monthNumber ?? 1) - 1;
  const names = MONTHS_LONG;
  const label = names[index] ?? "";
  const capitalized = label.charAt(0).toUpperCase() + label.slice(1);
  if (style == "long") return `${capitalized} de ${year}`;
  else return `${capitalized}`;
}

export function formatDate(date: string): string {
  const parsed = parseISODate(date);
  if (!parsed) return date;
  return parsed.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateShort(date: string): string {
  const parsed = parseISODate(date);
  if (!parsed) return date;
  return parsed.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
  });
}

export function parseISODate(date: string): Date | null {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

/** Lista de los N meses que terminan en `endMonth`, del más antiguo al más reciente. */
export function lastMonths(endMonth: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    addMonths(endMonth, index - (count - 1)),
  );
}
