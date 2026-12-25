"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Check } from "lucide-react"

import { useFieldErrors } from "@/lib/use-field-errors"
import { AppShell } from "@/components/app-shell"
import { JornadaFields, JornadaMeter, type JornadaValues } from "@/components/jornadas/jornada-form"
import { Action, ActionLink } from "@/components/kit/action"
import { Workbench } from "@/components/kit/meter"
import { Notice } from "@/components/kit/notice"
import { PageSign } from "@/components/kit/road-sign"
import { ErrorState, FormSkeleton, Panel } from "@/components/kit/states"

const EditarIngresoPage = () => {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [fecha, setFecha] = useState("")
  const [IngresoTotal, setIngresoTotal] = useState("")
  const [gastoGaso, setGastoGaso] = useState("")
  const [gastoComision, setGastoComision] = useState("")
  const [error, setError] = useState("")
  const [loadError, setLoadError] = useState("")
  const [success, setSuccess] = useState("")
  const [ingresoNeto, setIngresoNeto] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const { errors, validate, clear } = useFieldErrors()

  // Cargar datos actuales
  const loadIngreso = useCallback(async () => {
    if (!id) return
    setFetching(true)
    setLoadError("")
    try {
      const res = await fetch(`/api/ingresos/${id}`, { credentials: "include" })
      if (!res.ok) {
        setLoadError(
          res.status === 404 || res.status === 403
            ? "Esta jornada ya no existe o pertenece a otra cuenta."
            : "El servidor no respondió como esperábamos. Vuelve a intentarlo."
        )
      } else {
        const data = await res.json()
        setFecha(data.fecha?.slice(0, 10) || "")
        setIngresoTotal(data.IngresoTotal?.toString() || "")
        setGastoGaso(data.gastoGaso?.toString() || "")
        setGastoComision(data.gastoComision?.toString() || "")
      }
    } catch {
      setLoadError("No hay conexión. Revisa tu internet y vuelve a intentarlo.")
    }
    setFetching(false)
  }, [id])

  useEffect(() => {
    loadIngreso()
  }, [loadIngreso])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setIngresoNeto(null)
    if (!validate(e.currentTarget)) return
    setLoading(true)

    try {
      const response = await fetch(`/api/ingresos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fecha,
          IngresoTotal: Number(IngresoTotal),
          gastoGaso: Number(gastoGaso),
          gastoComision: Number(gastoComision),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess("Cambios guardados. Te llevamos a tu panel…")
        setIngresoNeto(
          Math.round(
            (Number(IngresoTotal) - Number(gastoGaso) - Number(gastoComision)) * 100
          ) / 100
        )
        setTimeout(() => router.push("/home"), 1500)
      } else {
        setError(data.error || "No pudimos guardar los cambios. Intenta de nuevo.")
      }
    } catch {
      setError("No hay conexión. Tus cambios siguen aquí: intenta de nuevo.")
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
      return Math.round((total - gaso - comision) * 100) / 100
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
      title="Editar jornada"
      sign={
        <PageSign title="Editar jornada" lead="Corrige los datos y guarda para actualizar tus totales.">
          {id && (
            <p className="text-[0.9375rem] text-sign-soft lg:text-right">
              Registro{" "}
              <span className="break-all font-mono text-sign-ink">{id}</span>
            </p>
          )}
        </PageSign>
      }
    >
      {loadError ? (
        <ErrorState title="No pudimos abrir esta jornada" body={loadError} onRetry={loadIngreso}>
          <ActionLink href="/home" tone="plate">
            Volver al panel
          </ActionLink>
        </ErrorState>
      ) : (
        <Workbench
          form={
            <Panel>
              {fetching ? (
                <FormSkeleton label="Cargando la jornada" fields={4} />
              ) : (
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
                    Guardar cambios
                  </Action>
                </form>
              )}
            </Panel>
          }
          meter={<JornadaMeter values={values} preview={calculatePreview()} saved={ingresoNeto} />}
        />
      )}
    </AppShell>
  )
}

export default EditarIngresoPage
