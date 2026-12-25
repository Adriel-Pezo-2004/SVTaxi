import * as React from "react"
import { CircleAlert, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type FieldProps = Omit<React.ComponentProps<"input">, "prefix"> & {
  label: string
  name: string
  icon?: LucideIcon
  /** Unidad visible junto al dato. `unitName` es cómo se lee en voz alta. */
  unit?: string
  unitName?: string
  unitSide?: "start" | "end"
  hint?: string
  error?: string
  /** Control dentro del campo, por ejemplo "mostrar contraseña". */
  trailing?: React.ReactNode
  /** Control relacionado, fuera del campo, por ejemplo la unidad de medida. */
  aside?: React.ReactNode
}

export function Field({
  label,
  name,
  id = name,
  icon: Icon,
  unit,
  unitName,
  unitSide = "start",
  hint,
  error,
  trailing,
  aside,
  className,
  ...input
}: FieldProps) {
  const hintId = hint ? `${id}-ayuda` : undefined
  const errorId = error ? `${id}-error` : undefined
  const unitTag = unit ? (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 select-none items-center font-mono text-base text-ink-soft",
        unitSide === "start" ? "pl-3.5" : "pr-3.5"
      )}
    >
      {unit}
    </span>
  ) : null

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-center gap-2 font-bold leading-tight">
        {Icon ? <Icon aria-hidden className="size-[1.125rem] shrink-0 text-ink-soft" /> : null}
        <span>
          {label}
          {unitName ? <span className="sr-only">, en {unitName}</span> : null}
        </span>
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div
          className={cn(
            "flex min-w-0 flex-1 items-stretch rounded-control border-2 bg-panel transition-colors duration-150",
            "has-[input:focus-visible]:outline has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus",
            error ? "border-alert" : "border-edge hover:border-ink"
          )}
        >
          {unitSide === "start" ? unitTag : null}
          <input
            id={id}
            name={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
            className="h-12 w-full min-w-0 flex-1 rounded-control bg-transparent px-3.5 text-lg tabular-nums text-ink outline-none placeholder:text-ink-soft disabled:cursor-not-allowed disabled:opacity-70"
            {...input}
          />
          {unitSide === "end" ? unitTag : null}
          {trailing}
        </div>
        {aside}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-[0.9375rem] font-semibold text-alert">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="mt-2 text-[0.9375rem] text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

type UnitSwitchProps = {
  legend: string
  name: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

/** Selector de unidad: radios nativos con las dos opciones siempre a la vista. */
export function UnitSwitch({ legend, name, value, options, onChange }: UnitSwitchProps) {
  return (
    <fieldset className="shrink-0">
      <legend className="sr-only">{legend}</legend>
      <div className="flex h-full rounded-control border-2 border-edge bg-panel p-1">
        {options.map((option) => (
          <label key={option.value} className="flex flex-1 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-[5px] px-3 text-[0.9375rem] font-semibold text-ink-soft transition-colors duration-150 hover:text-ink peer-checked:bg-ink peer-checked:text-panel peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
