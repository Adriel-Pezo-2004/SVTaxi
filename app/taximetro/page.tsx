"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Check, CircleAlert } from "lucide-react"

import { todayInputValue } from "@/lib/format"
import { useFieldErrors } from "@/lib/use-field-errors"
import { AppShell } from "@/components/app-shell"
import { Action } from "@/components/kit/action"
import { Field } from "@/components/kit/field"
import { Notice } from "@/components/kit/notice"
import { PageSign } from "@/components/kit/road-sign"
import { Panel } from "@/components/kit/states"

const RegistrarTaximetroPage = () => {
  const [fecha, setFecha] = useState("")
  const [kmrecord, setKmrecord] = useState<string>("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)
  const { errors, validate, fail, clear } = useFieldErrors()
  const router = useRouter()

  // La página se genera en el servidor: "hoy" se resuelve en el dispositivo.
  useEffect(() => {
    setFecha(todayInputValue())
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    if (!validate(e.currentTarget)) return

    const kmValue = parseFloat(kmrecord)
    if (isNaN(kmValue) || kmValue <= 0) {
      fail("kmrecord", "Escribe un número mayor a 0.")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/taximetro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({
          kmrecord: kmValue,
          fecha // ENVÍA LA FECHA TAL CUAL LA SELECCIONA EL USUARIO (YYYY-MM-DD)
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess("Kilómetros guardados. Te llevamos a tu panel…")
        setKmrecord("")
        setFecha(todayInputValue())
        setTimeout(() => router.push("/home"), 1500)
      } else {
        setError(data.error || "No pudimos guardar los kilómetros. Intenta de nuevo.")
      }
    } catch {
      setError("No hay conexión. Tus datos siguen aquí: intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  const handleKmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value === "" || /^[0-9]*\.?[0-9]*$/.test(value)) {
      setKmrecord(value)
    }
  }

  return (
    <AppShell
      title="Registrar kilómetros"
      sign={<PageSign title="Registrar kilómetros" lead="Anota lo que recorriste en tu jornada." />}
    >
      <Panel className="mx-auto max-w-2xl">
        <form onSubmit={handleSubmit} onInput={clear} noValidate className="space-y-6">
          <Field
            label="Fecha"
            name="fecha"
            icon={CalendarDays}
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            error={errors.fecha}
            required
          />

          {/* El dato de esta página es uno solo, así que el campo es la pantalla. */}
          <div>
            <div className="on-dark rounded-panel border-2 border-meter-edge bg-meter px-5 py-4 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink sm:px-6 sm:py-5">
              <label htmlFor="kmrecord" className="block font-bold text-meter-ink">
                Kilómetros recorridos
              </label>
              <div className="mt-2 flex items-baseline gap-3 font-mono text-lamp">
                <input
                  id="kmrecord"
                  name="kmrecord"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={kmrecord}
                  onChange={handleKmChange}
                  required
                  aria-invalid={errors.kmrecord ? true : undefined}
                  aria-describedby={errors.kmrecord ? "kmrecord-error" : undefined}
                  placeholder="0.0"
                  className="w-full min-w-0 flex-1 bg-transparent text-right text-6xl font-medium tracking-[-0.03em] text-lamp caret-lamp outline-none placeholder:text-meter-soft sm:text-7xl"
                />
                <span aria-hidden className="text-3xl">
                  km
                </span>
              </div>
            </div>
            {errors.kmrecord && (
              <p
                id="kmrecord-error"
                className="mt-2 flex items-start gap-1.5 text-[0.9375rem] font-semibold text-alert"
              >
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                {errors.kmrecord}
              </p>
            )}
          </div>

          {error && <Notice tone="error">{error}</Notice>}
          {success && <Notice tone="success">{success}</Notice>}

          <Action type="submit" busy={loading} className="w-full">
            <Check aria-hidden className="size-5" />
            Guardar kilómetros
          </Action>
        </form>
      </Panel>
    </AppShell>
  )
}

export default RegistrarTaximetroPage
