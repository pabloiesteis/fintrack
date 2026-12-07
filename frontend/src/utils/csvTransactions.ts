import Papa from "papaparse";
import type { Category, TransactionInput, TransactionType } from "@/types";

export interface CsvParsedRow {
  /** Número de línea en el archivo CSV (empezando en 2 tras la cabecera) */
  rowNumber: number;
  valid: boolean;
  errors: string[];
  /** Indica si la categoría se asignó por defecto al no venir o no coincidir */
  categoryAutoAssigned: boolean;
  /** Datos normalizados listos para enviar a la API cuando valid === true */
  data: TransactionInput;
  /** Valores originales útiles para mostrar si la fila tiene errores */
  rawDate: string;
  rawAmount: string;
  rawCategory: string;
}

export interface CsvParseResult {
  rows: CsvParsedRow[];
  delimiter: string;
  fatalError: string | null;
}

function normalizeKey(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function pickField(
  record: Record<string, string>,
  aliases: string[],
): string {
  for (const [key, value] of Object.entries(record)) {
    if (aliases.includes(normalizeKey(key))) {
      return typeof value === "string" ? value.trim() : String(value ?? "").trim();
    }
  }
  return "";
}

/**
 * Admite formatos habituales:
 * - YYYY-MM-DD / YYYY/MM/DD
 * - DD/MM/YYYY / DD-MM-YYYY
 */
function parseDateValue(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  let year: number;
  let month: number;
  let day: number;

  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(cleaned);
  const euMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(cleaned);

  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (euMatch) {
    day = Number(euMatch[1]);
    month = Number(euMatch[2]);
    year = Number(euMatch[3]);
  } else {
    return null;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Admite formatos numéricos europeos (1.234,56 / -42,50 €) e internacionales (1,234.56 / -42.50).
 */
function parseAmountValue(raw: string): number | null {
  let cleaned = raw
    .trim()
    .replace(/[€$£\s]/g, "")
    .replace(/\u00A0/g, "");
  if (!cleaned) return null;

  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
      // Formato europeo: 1.234,56
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      // Formato US: 1,234.56
      cleaned = cleaned.replace(/,/g, "");
    }
  } else if (hasComma) {
    cleaned = cleaned.replace(",", ".");
  }

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed === 0) return null;
  return parsed;
}

function parseTypeValue(raw: string): TransactionType | null {
  const normalized = normalizeKey(raw);
  if (!normalized) return null;

  if (
    ["income", "ingreso", "ingresos", "abono", "entrada", "haber", "plus"].includes(
      normalized,
    ) ||
    raw.trim() === "+"
  ) {
    return "income";
  }

  if (
    ["expense", "gasto", "gastos", "cargo", "salida", "debe", "minus"].includes(
      normalized,
    ) ||
    raw.trim() === "-"
  ) {
    return "expense";
  }

  return null;
}

function resolveCategory(
  rawCategory: string,
  type: TransactionType,
  categories: Category[],
): { categoryId: number; autoAssigned: boolean } {
  const ofType = categories.filter((c) => c.type === type);

  if (rawCategory) {
    const asId = Number(rawCategory);
    if (Number.isInteger(asId) && asId > 0) {
      const byId = ofType.find((c) => c.id === asId);
      if (byId) return { categoryId: byId.id, autoAssigned: false };
    }

    const norm = normalizeKey(rawCategory);
    const exact = ofType.find((c) => normalizeKey(c.name) === norm);
    if (exact) return { categoryId: exact.id, autoAssigned: false };

    const partial = ofType.find(
      (c) => normalizeKey(c.name).includes(norm) || norm.includes(normalizeKey(c.name)),
    );
    if (partial) return { categoryId: partial.id, autoAssigned: false };
  }

  // Fallback a "Otros gastos" / "Otros ingresos" o primera categoría disponible del tipo
  const fallbackName = type === "expense" ? "otrosgastos" : "otrosingresos";
  const fallback =
    ofType.find((c) => normalizeKey(c.name) === fallbackName) ?? ofType[0];

  return {
    categoryId: fallback?.id ?? 0,
    autoAssigned: true,
  };
}

const DATE_ALIASES = ["fecha", "date", "dia", "fechavalor", "fvalor", "fechaoperacion"];
const DESC_ALIASES = [
  "descripcion",
  "concepto",
  "description",
  "detalle",
  "titulo",
  "movimiento",
  "comercio",
];
const AMOUNT_ALIASES = ["importe", "cantidad", "monto", "amount", "valor", "total"];
const TYPE_ALIASES = ["tipo", "type", "tipomovimiento", "clase"];
const CATEGORY_ALIASES = ["categoria", "category", "categoryid", "idcategoria"];
const NOTES_ALIASES = ["notas", "nota", "notes", "observaciones", "comentario", "comentarios"];

export function parseTransactionsCsv(
  file: File,
  categories: Category[],
): Promise<CsvParseResult> {
  return new Promise((resolve) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      encoding: "UTF-8",
      complete(results) {
        const delimiter = results.meta.delimiter || ",";
        const fields = (results.meta.fields ?? []).map(normalizeKey);

        if (!results.data.length) {
          resolve({
            rows: [],
            delimiter,
            fatalError: "El archivo CSV no contiene filas de datos.",
          });
          return;
        }

        const hasDateCol = fields.some((f) => DATE_ALIASES.includes(f));
        const hasAmountCol = fields.some((f) => AMOUNT_ALIASES.includes(f));
        const hasDescCol = fields.some((f) => DESC_ALIASES.includes(f));

        if (!hasDateCol || !hasAmountCol || !hasDescCol) {
          resolve({
            rows: [],
            delimiter,
            fatalError:
              "El CSV debe incluir al menos las columnas de fecha, descripción (o concepto) e importe. Descarga la plantilla de ejemplo para ver el formato.",
          });
          return;
        }

        const rows: CsvParsedRow[] = results.data.map((record, index) => {
          const rowNumber = index + 2;
          const errors: string[] = [];

          const rawDate = pickField(record, DATE_ALIASES);
          const rawDescription = pickField(record, DESC_ALIASES);
          const rawAmount = pickField(record, AMOUNT_ALIASES);
          const rawType = pickField(record, TYPE_ALIASES);
          const rawCategory = pickField(record, CATEGORY_ALIASES);
          const rawNotes = pickField(record, NOTES_ALIASES);

          const parsedDate = parseDateValue(rawDate);
          if (!parsedDate) {
            errors.push("Fecha inválida (usa YYYY-MM-DD o DD/MM/YYYY)");
          }

          const description = rawDescription.slice(0, 120);
          if (!description) {
            errors.push("Falta la descripción");
          }

          const signedAmount = parseAmountValue(rawAmount);
          if (signedAmount === null) {
            errors.push("Importe inválido o igual a cero");
          }

          let type: TransactionType = "expense";
          if (rawType) {
            const parsedType = parseTypeValue(rawType);
            if (!parsedType) {
              errors.push("Tipo no reconocido (usa ingreso/gasto o income/expense)");
            } else {
              type = parsedType;
            }
          } else if (signedAmount !== null) {
            // Si no hay columna tipo, se infiere por el signo del importe
            type = signedAmount < 0 ? "expense" : "income";
          }

          const amount =
            signedAmount !== null ? Number(Math.abs(signedAmount).toFixed(2)) : 0;

          const { categoryId, autoAssigned } = resolveCategory(
            rawCategory,
            type,
            categories,
          );
          if (!categoryId) {
            errors.push("No se encontró una categoría válida");
          }

          const notes = rawNotes ? rawNotes.slice(0, 300) : null;

          return {
            rowNumber,
            valid: errors.length === 0,
            errors,
            categoryAutoAssigned: autoAssigned,
            data: {
              type,
              amount,
              description,
              date: parsedDate ?? "",
              categoryId,
              notes,
            },
            rawDate,
            rawAmount,
            rawCategory,
          };
        });

        resolve({ rows, delimiter, fatalError: null });
      },
      error(err) {
        resolve({
          rows: [],
          delimiter: ",",
          fatalError: `No se pudo leer el archivo CSV: ${err.message}`,
        });
      },
    });
  });
}

export function buildCsvTemplate(): string {
  const sampleRows = [
    {
      fecha: "2026-12-01",
      tipo: "ingreso",
      importe: "2500.00",
      descripcion: "Nómina mensual",
      categoria: "Nómina",
      notas: "Transferencia empresa",
    },
    {
      fecha: "2026-12-02",
      tipo: "gasto",
      importe: "68.45",
      descripcion: "Supermercado Mercadona",
      categoria: "Alimentación",
      notas: "Compra semanal",
    },
    {
      fecha: "2026-12-02",
      tipo: "gasto",
      importe: "54.00",
      descripcion: "Abono transporte",
      categoria: "Transporte",
      notas: "",
    },
    {
      fecha: "2026-12-02",
      tipo: "gasto",
      importe: "32.50",
      descripcion: "Cena con amigos",
      categoria: "Ocio",
      notas: "Restaurante centro",
    },
  ];

  return Papa.unparse(sampleRows, {
    columns: ["fecha", "tipo", "importe", "descripcion", "categoria", "notas"],
  });
}
