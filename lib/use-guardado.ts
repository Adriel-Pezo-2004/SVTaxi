"use client"

import { useEffect, useRef, useState } from "react"

type Opciones<Valores, Guardado> = {
  url: string
  vacio: Valores
  /** Convierte lo guardado en los textos que muestran los campos. */
  leer: (guardado: Guardado) => Valores
}

/**
 * Campos que empiezan con lo último que guardó el usuario: los carga con GET y
 * los guarda con PUT en la misma ruta. `opciones` debe ser una constante.
 */
export function useGuardado<Valores, Guardado>({ url, vacio, leer }: Opciones<Valores, Guardado>) {
  const [valores, setValores] = useState(vacio)
  const [guardado, setGuardado] = useState<Guardado | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState("")
  const [exito, setExito] = useState("")
  const editado = useRef(false)

  useEffect(() => {
    let activo = true
    fetch(url, { credentials: "include" })
      .then(async (response) => {
        // Sin sesión la calculadora sigue sirviendo, solo que sin datos guardados
        if (response.status === 401) return
        if (!response.ok) throw new Error(`${url} respondió ${response.status}`)
        const data: Guardado | null = await response.json()
        if (!activo || !data) return

        setGuardado(data)
        // No pisar lo que la persona ya empezó a escribir
        if (!editado.current) setValores(leer(data))
      })
      .catch(() => {
        if (activo) setError("No pudimos cargar tus datos guardados. Puedes escribirlos aquí.")
      })
    return () => {
      activo = false
    }
  }, [url, leer])

  const cambiar = (cambios: Partial<Valores>) => {
    editado.current = true
    setError("")
    setExito("")
    setValores((actuales) => ({ ...actuales, ...cambios }))
  }

  /** Muestra un error de validación sin enviar nada. */
  const rechazar = (mensaje: string) => {
    setExito("")
    setError(mensaje)
  }

  const enviar = async (body: object, mensajeExito: string) => {
    setError("")
    setExito("")
    setGuardando(true)
    try {
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      })
      const data = await response.json()

      if (response.ok) {
        setGuardado(data)
        setExito(mensajeExito)
      } else if (response.status === 401) {
        setError("Tu sesión terminó. Inicia sesión para guardar.")
      } else {
        setError(data.error || "No pudimos guardar tus datos. Intenta de nuevo.")
      }
    } catch {
      setError("No hay conexión. Tus datos siguen aquí: intenta de nuevo.")
    } finally {
      setGuardando(false)
    }
  }

  return { valores, cambiar, guardado, enviar, rechazar, guardando, error, exito }
}
