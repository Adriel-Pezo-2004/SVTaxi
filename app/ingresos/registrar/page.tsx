"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"

import { todayInputValue } from "@/lib/format"
import { useFieldErrors } from "@/lib/use-field-errors"
import { AppShell } from "@/components/app-shell"
import { JornadaFields, JornadaMeter, type JornadaValues } from "@/components/jornadas/jornada-form"
import { Action } from "@/components/kit/action"
import { Workbench } from "@/components/kit/meter"
import { Notice } from "@/components/kit/notice"
import { PageSign } from "@/components/kit/road-sign"
import { Panel } from "@/components/kit/states"

const RegistrarIngresoPage = () => {
  const [fecha, setFecha] = useState("")
  const [IngresoTotal, setIngresoTotal] = useState("")
  const [gastoGaso, setGastoGaso] = useState("")
  const [gastoComision, setGastoComision] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [ingresoNeto, setIngresoNeto] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const { errors, validate, clear } = useFieldErrors()
  const router = useRouter()

  // La página se genera en el servidor: "hoy" se resuelve en el dispositivo.
  useEffect(() => {
    setFecha(todayInputValue())
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setIngresoNeto(null)
    if (!validate(e.currentTarget)) return
    setLoading(true)

    try {
      const response = await fetch("/api/ingresos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha,
          IngresoTotal: Number(IngresoTotal),
          gastoGaso: Number(gastoGaso),
          gastoComision: Number(gastoComision),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess("Jornada guardada. Te llevamos a tu panel…")
        setIngresoNeto(data.IngresoNeto)
        setIngresoTotal("")
        setGastoGaso("")
        setGastoComision("")
        setTimeout(() => router.push("/home"), 1500)
      } else {
        setError(data.error || "No pudimos guardar la jornada. Intenta de nuevo.")
      }
    } catch {
      setError("No hay conexión. Tus datos siguen aquí: intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  // Calculate preview of net income
  const calculatePreview = () => {
    if (IngresoTotal && gastoGaso && gastoComision) {
      const total = Number(IngresoTotal)
      const gaso = Number(gastoGaso)
      const comision = Number(gastoComision)
      return total - gaso - comision
    }
    return null
  }

  const values: JornadaValues = { fecha, IngresoTotal, gastoGaso, gastoComision }
  const setters = {
    fecha: setFecha,
    IngresoTotal: setIngresoTotal,
    gastoGaso: setGastoGaso,
    gastoComision: setGastoComision,
  }

  return (
    <AppShell
      title="Registrar jornada"
      sign={
        <PageSign title="Registrar jornada" lead="Anota lo que cobraste y lo que gastaste en el día." />
      }
    >
      <Workbench
        form={
          <Panel>
            <form onSubmit={handleSubmit} onInput={clear} noValidate className="space-y-6">
              <JornadaFields
                values={values}
                errors={errors}
                onChange={(field, value) => setters[field](value)}
              />
              {error && <Notice tone="error">{error}</Notice>}
              {success && <Notice tone="success">{success}</Notice>}
              <Action type="submit" busy={loading} className="w-full">
                <Check aria-hidden className="size-5" />
                Guardar jornada
              </Action>
            </form>
          </Panel>
        }
        meter={<JornadaMeter values={values} preview={calculatePreview()} saved={ingresoNeto} />}
      />
    </AppShell>
  )
}

export default RegistrarIngresoPage
