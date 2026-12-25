const NBSP = "\u00A0"
const MINUS = "\u2212"

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const MESES = [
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
]

/** toFixed + separador de miles. Determinista: mismo texto en servidor y navegador. */
export function formatNumber(value: number, decimals = 2) {
  if (!Number.isFinite(value)) return "—"
  const fixed = value.toFixed(decimals)
  const isNegative = Number(fixed) < 0
  const [integer, fraction] = fixed.replace("-", "").split(".")
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return `${isNegative ? MINUS : ""}${grouped}${fraction ? `.${fraction}` : ""}`
}

export function formatSoles(value: number, decimals = 2) {
  const text = formatNumber(value, decimals)
  return text.startsWith(MINUS)
    ? `${MINUS}S/${NBSP}${text.slice(1)}`
    : `S/${NBSP}${text}`
}

export type FechaParts = {
  iso: string
  weekdayShort: string
  day: string
  full: string
  monthKey: string
  monthLabel: string
}

/**
 * Las fechas se guardan como medianoche UTC del día elegido, así que se leen en
 * UTC. Leerlas en hora local mostraría el día anterior en Perú (UTC-5).
 */
export function readFecha(fecha: string): FechaParts | null {
  const date = new Date(fecha)
  if (Number.isNaN(date.getTime())) return null

  const weekday = DIAS[date.getUTCDay()]
  const month = MESES[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  const day = date.getUTCDate()
  const iso = date.toISOString().slice(0, 10)

  return {
    iso,
    weekdayShort: weekday.slice(0, 3),
    day: String(day),
    full: `${weekday}, ${day} de ${month} de ${year}`,
    monthKey: iso.slice(0, 7),
    monthLabel: `${month[0].toUpperCase()}${month.slice(1)} ${year}`,
  }
}

/** Fecha de hoy en el dispositivo, en el formato que usa <input type="date">. */
export function todayInputValue() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

export type MonthGroup<T> = { key: string; label: string; items: T[] }

/** Agrupa registros por mes respetando el orden en que llegan. */
export function groupByMonth<T extends { fecha: string }>(records: T[]): MonthGroup<T>[] {
  const groups = new Map<string, MonthGroup<T>>()
  for (const record of records) {
    const parts = readFecha(record.fecha)
    const key = parts?.monthKey ?? "sin-fecha"
    const group = groups.get(key)
    if (group) {
      group.items.push(record)
    } else {
      groups.set(key, { key, label: parts?.monthLabel ?? "Sin fecha", items: [record] })
    }
  }
  return Array.from(groups.values())
}
