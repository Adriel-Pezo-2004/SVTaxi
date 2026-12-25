import * as React from "react"
import { Banknote, CalendarDays, Fuel, Percent } from "lucide-react"

import { formatNumber, formatSoles } from "@/lib/format"
import { Field } from "@/components/kit/field"
import { Meter } from "@/components/kit/meter"

export type JornadaValues = {
  fecha: string
  IngresoTotal: string
  gastoGaso: string
  gastoComision: string
}

type JornadaFieldsProps = {
  values: JornadaValues
  errors: Record<string, string>
  onChange: (field: keyof JornadaValues, value: string) => void
}

const AMOUNT = {
  type: "number",
  inputMode: "decimal",
  min: 0,
  step: "0.01",
  unit: "S/",
  unitName: "soles",
  placeholder: "0.00",
  required: true,
} as const

/** Los cuatro datos de una jornada, iguales al registrar y al editar. */
export function JornadaFields({ values, errors, onChange }: JornadaFieldsProps) {
  return (
    <div className="grid items-start gap-6 sm:grid-cols-2 sm:gap-x-5">
      <Field
        label="Fecha"
        name="fecha"
        icon={CalendarDays}
        type="date"
        value={values.fecha}
        onChange={(event) => onChange("fecha", event.target.value)}
        error={errors.fecha}
        required
      />
      <Field
        {...AMOUNT}
        label="Ingreso total"
        name="ingreso"
        icon={Banknote}
        value={values.IngresoTotal}
        onChange={(event) => onChange("IngresoTotal", event.target.value)}
        error={errors.ingreso}
        hint="Antes de descontar gastos."
      />
      <Field
        {...AMOUNT}
        label="Gasto de gasolina"
        name="gastoGaso"
        icon={Fuel}
        value={values.gastoGaso}
        onChange={(event) => onChange("gastoGaso", event.target.value)}
        error={errors.gastoGaso}
      />
      <Field
        {...AMOUNT}
        label="Gasto de comisión"
        name="gastoComision"
        icon={Percent}
        value={values.gastoComision}
        onChange={(event) => onChange("gastoComision", event.target.value)}
        error={errors.gastoComision}
      />
    </div>
  )
}

export function JornadaMeter({
  values,
  preview,
  saved,
}: {
  values: JornadaValues
  preview: number | null
  /** Neto confirmado por el servidor después de guardar. */
  saved: number | null
}) {
  const amount = saved ?? preview

  return (
    <Meter
      label={saved !== null ? "Ingreso neto guardado" : "Ingreso neto"}
      unit="S/"
      value={amount === null ? null : formatNumber(amount)}
      sources="ingreso gastoGaso gastoComision"
    >
      {saved === null && preview !== null ? (
        <p className="font-mono tabular-nums">
          {formatSoles(Number(values.IngresoTotal))} − {formatNumber(Number(values.gastoGaso))} −{" "}
          {formatNumber(Number(values.gastoComision))}
        </p>
      ) : saved === null ? (
        <p>Completa los tres montos para ver cuánto te queda.</p>
      ) : (
        <p>Ya forma parte de tus totales.</p>
      )}
    </Meter>
  )
}
