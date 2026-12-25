const LITROS_POR_GALON = 3.78541

export const UNIDADES_PRECIO = ["litro", "galon"] as const
export type UnidadPrecio = (typeof UNIDADES_PRECIO)[number]

export const UNIDADES_CONSUMO = ["litros", "galones"] as const
export type UnidadConsumo = (typeof UNIDADES_CONSUMO)[number]

export type Combustible = {
  precio: number
  unidadPrecio: UnidadPrecio
  /** Cada 100 km */
  consumo: number
  unidadConsumo: UnidadConsumo
}

/** Soles de gasolina que cuesta recorrer un kilómetro. */
export function costoGasolinaPorKm({ precio, unidadPrecio, consumo, unidadConsumo }: Combustible) {
  const precioLitro = unidadPrecio === "galon" ? precio / LITROS_POR_GALON : precio
  const litrosCada100Km = unidadConsumo === "galones" ? consumo * LITROS_POR_GALON : consumo
  return (litrosCada100Km / 100) * precioLitro
}

export type DatosTarifa = {
  metaMensual: number
  diasTrabajo: number
  /** Porcentaje que cobra la app, de 0 a 100 */
  comision: number
  costoPorKm: number
  kmDia: number
  /** Parte de los km del día que se hace sin cliente. El resto es viaje. NaN si falta. */
  porcentajeRecogida: number
}

// La recogida se cobra al 80% de su costo por ser un trayecto sin cliente
const FACTOR_RECOGIDA = 0.8

/**
 * Tarifa por km necesaria para llegar a la meta. Lo cobrado en el día es igual
 * al ingreso bruto: meta neta + gasolina + comisión de la app.
 * Las tarifas son NaN mientras falten datos.
 */
export function calcularTarifa(datos: DatosTarifa) {
  const { metaMensual, diasTrabajo, comision, costoPorKm, kmDia, porcentajeRecogida } = datos

  const gastoGasDia = costoPorKm * kmDia
  const metaNetaDia = diasTrabajo > 0 ? metaMensual / diasTrabajo : 0
  // Con una comisión del 100% ninguna tarifa alcanza la meta
  const ingresoBrutoDia = comision < 100 ? (metaNetaDia + gastoGasDia) / (1 - comision / 100) : NaN
  const comisionApp = ingresoBrutoDia * (comision / 100)

  const hayReparto = porcentajeRecogida >= 0 && porcentajeRecogida < 100
  const kmRecogida = hayReparto ? kmDia * (porcentajeRecogida / 100) : 0
  const kmViaje = hayReparto ? kmDia - kmRecogida : 0

  const completo = metaNetaDia > 0 && costoPorKm > 0 && kmViaje > 0
  const precioKmRecogida = completo ? costoPorKm * FACTOR_RECOGIDA : NaN
  // El viaje con cliente paga todo lo que no cubre la recogida
  const precioKmViaje = completo ? (ingresoBrutoDia - precioKmRecogida * kmRecogida) / kmViaje : NaN
  const precioKmTotal = completo ? ingresoBrutoDia / kmDia : NaN

  return {
    kmRecogida,
    kmViaje,
    gastoGasDia,
    metaNetaDia,
    ingresoBrutoDia,
    comisionApp,
    precioKmRecogida,
    precioKmViaje,
    precioKmTotal,
    /** Ganancia sobre la gasolina que hay que usar en /cobro para llegar a la meta */
    gananciaEquivalente: (precioKmTotal / costoPorKm - 1) * 100,
  }
}

export type DatosCobro = {
  costoPorKm: number
  kmRecogida: number
  kmViaje: number
  /** Porcentaje que se suma al gasto de gasolina */
  ganancia: number
}

/** Cobro de una carrera: la gasolina de todo el recorrido más la ganancia. */
export function calcularCobro({ costoPorKm, kmRecogida, kmViaje, ganancia }: DatosCobro) {
  const km = kmRecogida + kmViaje
  const gasolina = costoPorKm * km
  const montoGanancia = gasolina * (ganancia / 100)
  return { km, gasolina, montoGanancia, total: gasolina + montoGanancia }
}
