"use client"

import * as React from "react"
import { Calculator, CalendarPlus, CarTaxiFront, Eye, EyeOff, Route } from "lucide-react"

import { BRAND } from "@/lib/brand"
import { Wordmark } from "@/components/brand"
import { Field } from "@/components/kit/field"
import { RoadSign } from "@/components/kit/road-sign"

const DESTINATIONS = [
  { icon: CalendarPlus, name: "Jornadas", detail: "lo que ganas y lo que gastas" },
  { icon: Route, name: "Kilómetros", detail: "lo que recorres cada día" },
  { icon: CarTaxiFront, name: "Carrera", detail: "cuánto cobrar por el viaje" },
  { icon: Calculator, name: "Calculadora", detail: "tu tarifa según tu meta" },
]

function Hangers() {
  return (
    <div aria-hidden className="flex justify-between px-[14%]">
      <span className="h-5 w-2.5 bg-beam sm:h-8 lg:h-[clamp(3rem,11vh,8rem)]" />
      <span className="h-5 w-2.5 bg-beam sm:h-8 lg:h-[clamp(3rem,11vh,8rem)]" />
    </div>
  )
}

/** Entrada a la app: un pórtico de carretera con dos letreros. */
export function AuthScreen({
  title,
  lead,
  children,
}: {
  title: string
  lead: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <title>{`${title} · ${BRAND.name}`}</title>
      <div aria-hidden className="h-4 shrink-0 bg-beam sm:h-6" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 pb-12 sm:px-6 lg:border-x-[14px] lg:border-beam lg:px-14">
        <div className="mx-auto grid max-w-xl lg:max-w-none lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
          <div className="flex flex-col">
            <Hangers />
            <RoadSign fill className="sm:px-10 lg:py-12">
              <Wordmark size="xl" />
              <p className="mt-5 max-w-[30ch] text-pretty text-lg leading-snug text-sign-soft sm:text-xl lg:mt-8">
                Tu trabajo al volante, en números claros.
              </p>
              <ul className="mt-9 hidden border-t-2 border-sign-ink lg:block">
                {DESTINATIONS.map((item) => (
                  <li key={item.name} className="flex items-center gap-4 border-b border-sign-line py-3.5 last:border-b-0 last:pb-0">
                    <item.icon aria-hidden className="size-6 shrink-0" />
                    <span className="text-xl font-bold">{item.name}</span>
                    <span className="ml-auto text-right text-sign-soft">{item.detail}</span>
                  </li>
                ))}
              </ul>
            </RoadSign>
          </div>

          <div className="flex flex-col">
            <Hangers />
            <div className="relative flex-1 rounded-sign bg-panel">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-1.5 rounded-[11px] border-2 border-ink"
              />
              <div className="relative px-6 py-8 sm:px-10 sm:py-10">
                <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.01em]">{title}</h1>
                <p className="mt-1.5 text-lg text-ink-soft">{lead}</p>
                <div className="mt-7">{children}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <div aria-hidden className="on-dark flex h-10 shrink-0 items-center bg-beam sm:h-14">
        <span className="lane-line h-1 w-full" />
      </div>
    </div>
  )
}

export function PasswordField({
  value,
  onChange,
  error,
  autoComplete,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  autoComplete: "current-password" | "new-password"
}) {
  const [visible, setVisible] = React.useState(false)

  return (
    <Field
      label="Contraseña"
      name="password"
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={error}
      required
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          aria-label="Mostrar contraseña"
          title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="inline-flex w-12 shrink-0 items-center justify-center rounded-control text-ink-soft hover:text-ink"
        >
          {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      }
    />
  )
}
