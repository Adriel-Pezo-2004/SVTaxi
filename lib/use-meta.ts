"use client"

import { useGuardado } from "@/lib/use-guardado"

type Guardado = {
  metaMensual: number | null
  diasTrabajo: number | null
  comision: number | null
  kmDia: number | null
  porcentajeRecogida: number | null
}

const texto = (valor: number | null) => (valor === null ? "" : String(valor))
const numero = (valor: string) => (valor === "" ? null : Number(valor))

const esPorcentaje = (valor: string) => valor !== "" && Number(valor) >= 0 && Number(valor) <= 100
/** Lo que falta para llegar a 100. */
const resto = (valor: string) => (esPorcentaje(valor) ? String(Number((100 - Number(valor)).toFixed(2))) : "")

export const errorPorcentaje = (valor: string) =>
  valor === "" || esPorcentaje(valor) ? undefined : "Escribe un número entre 0 y 100."

const OPCIONES = {
  url: "/api/meta",
  vacio: {
    metaMensual: "",
    diasTrabajo: "",
    comision: "",
    kmDia: "",
    // Reparto de los km del día. Siempre suman 100.
    porcentajeRecogida: "",
    porcentajeViaje: "",
  },
  leer: (guardado: Guardado) => ({
    metaMensual: texto(guardado.metaMensual),
    diasTrabajo: texto(guardado.diasTrabajo),
    comision: texto(guardado.comision),
    kmDia: texto(guardado.kmDia),
    porcentajeRecogida: texto(guardado.porcentajeRecogida),
    porcentajeViaje: resto(texto(guardado.porcentajeRecogida)),
  }),
}

/** Meta mensual y kilómetros de la calculadora. Se guardan una vez por usuario. */
export function useMeta() {
  const { enviar, rechazar, guardado, ...estado } = useGuardado(OPCIONES)
  const { valores, cambiar } = estado
  const { porcentajeRecogida, porcentajeViaje } = valores

  const guardar = () => {
    if (Object.values(valores).every((valor) => valor === "")) {
      rechazar("Escribe tu meta o tus kilómetros antes de guardar.")
      return
    }
    if (errorPorcentaje(porcentajeRecogida) || errorPorcentaje(porcentajeViaje)) {
      rechazar("Corrige los porcentajes de recogida y viaje antes de guardar.")
      return
    }
    return enviar(
      {
        metaMensual: numero(valores.metaMensual),
        diasTrabajo: numero(valores.diasTrabajo),
        comision: numero(valores.comision),
        kmDia: numero(valores.kmDia),
        porcentajeRecogida: numero(porcentajeRecogida),
      },
      "Meta y kilómetros guardados."
    )
  }

  return {
    ...estado,
    guardar,
    hayGuardado: guardado !== null,
    cambiarRecogida: (valor: string) => cambiar({ porcentajeRecogida: valor, porcentajeViaje: resto(valor) }),
    cambiarViaje: (valor: string) => cambiar({ porcentajeViaje: valor, porcentajeRecogida: resto(valor) }),
  }
}
