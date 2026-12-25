import * as React from "react"

import { cn } from "@/lib/utils"

function digitSize(value: string) {
  if (value.length > 11) return "text-2xl sm:text-3xl"
  if (value.length > 8) return "text-4xl sm:text-5xl"
  return "text-5xl sm:text-6xl"
}

/** En una fuente monoespaciada el punto ocupa un dígito entero: aquí se junta. */
function Digits({ value }: { value: string }) {
  return value.split(/([.,])/).map((part, index) =>
    part === "." || part === "," ? (
      <span key={index} className="-mx-[0.16em]">
        {part}
      </span>
    ) : (
      part
    )
  )
}

/**
 * Pantalla de taxímetro. Solo muestra valores que se calculan en vivo; lo ya
 * guardado va en el letrero verde.
 */
export function Meter({
  label,
  unit,
  unitName,
  value,
  sources,
  children,
}: {
  label: string
  unit: string
  /** Aclaración junto al nombre, por ejemplo "por kilómetro". */
  unitName?: string
  /** `null` cuando todavía faltan datos. */
  value: string | null
  /** Ids de los campos que alimentan el cálculo. */
  sources: string
  children?: React.ReactNode
}) {
  return (
    <div className="on-dark rounded-panel border-2 border-meter-edge bg-meter px-5 py-4 text-meter-soft sm:px-6 sm:py-5">
      <output htmlFor={sources} className="block">
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-bold text-meter-ink">{label}</span>
          {unitName ? <span className="text-[0.9375rem]">{unitName}</span> : null}
        </span>
        <span className="mt-1 flex items-baseline justify-between gap-3 font-mono text-lamp sm:mt-3">
          <span className="text-2xl sm:text-3xl">{unit}</span>
          <span
            className={cn(
              "min-w-0 break-all text-right font-medium leading-none tracking-[-0.03em]",
              digitSize(value ?? "")
            )}
          >
            {value !== null ? (
              <Digits value={value} />
            ) : (
              <>
                <span aria-hidden>- - -</span>
                <span className="sr-only">sin calcular</span>
              </>
            )}
          </span>
        </span>
      </output>
      {children ? (
        <div className="mt-2 border-t border-meter-edge pt-2 text-[0.9375rem] leading-snug sm:mt-4 sm:pt-3">
          {children}
        </div>
      ) : null}
    </div>
  )
}

/**
 * Formulario + pantalla. En móvil la pantalla queda fija arriba para ver el
 * resultado mientras se escribe; en escritorio pasa a la segunda columna.
 */
export function Workbench({
  form,
  meter,
  details,
}: {
  form: React.ReactNode
  meter: React.ReactNode
  details?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-6">
      <div className="lg:row-span-2">{form}</div>
      <div className="sticky top-2 z-20 order-first lg:static lg:order-none">{meter}</div>
      {details ? <div className="lg:col-start-2">{details}</div> : null}
    </div>
  )
}
