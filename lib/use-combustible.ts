"use client"

import { todayInputValue } from "@/lib/format"
import { costoGasolinaPorKm, type Combustible, type UnidadConsumo, type UnidadPrecio } from "@/lib/tarifa"
import { useGuardado } from "@/lib/use-guardado"

type Valores = {
  precio: string
  unidadPrecio: UnidadPrecio
  consumo: string
  unidadConsumo: UnidadConsumo
  /** Porcentaje sobre el gasto de gasolina */
  ganancia: string
}

type Guardado = Combustible & { fecha: string; ganancia: number | null }

const OPCIONES = {
  url: "/api/combustible",
  vacio: { precio: "", unidadPrecio: "litro", consumo: "", unidadConsumo: "litros", ganancia: "" } as Valores,
  leer: (guardado: Guardado): Valores => ({
    precio: String(guardado.precio),
    unidadPrecio: guardado.unidadPrecio,
    consumo: String(guardado.consumo),
    unidadConsumo: guardado.unidadConsumo,
    ganancia: guardado.ganancia === null ? "" : String(guardado.ganancia),
  }),
}

/** Precio de la gasolina, consumo y ganancia. Se guarda un registro por día. */
export function useCombustible() {
  const { enviar, rechazar, guardado, ...estado } = useGuardado(OPCIONES)
  const { valores } = estado

  const precio = Number(valores.precio) || 0
  const consumo = Number(valores.consumo) || 0

  const guardar = () => {
    if (precio <= 0 || consumo <= 0) {
      rechazar("Escribe el precio de la gasolina y el consumo antes de guardar.")
      return
    }
    return enviar(
      {
        fecha: todayInputValue(),
        precio,
        unidadPrecio: valores.unidadPrecio,
        consumo,
        unidadConsumo: valores.unidadConsumo,
        ganancia: valores.ganancia === "" ? undefined : Number(valores.ganancia),
      },
      "Valores de hoy guardados."
    )
  }

  return {
    ...estado,
    guardar,
    fechaGuardada: guardado?.fecha ?? null,
    costoPorKm: costoGasolinaPorKm({
      precio,
      unidadPrecio: valores.unidadPrecio,
      consumo,
      unidadConsumo: valores.unidadConsumo,
    }),
  }
}

export type CombustibleDelDia = ReturnType<typeof useCombustible>
