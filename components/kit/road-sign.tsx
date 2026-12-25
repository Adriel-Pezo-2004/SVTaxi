import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { cn } from "@/lib/utils"

/** Letrero vial: placa verde con filete blanco interior. */
export function RoadSign({
  className,
  children,
  hanging = false,
  fill = false,
}: {
  className?: string
  children: React.ReactNode
  /** Sin esquinas superiores redondeadas: cuelga directo de la viga. */
  hanging?: boolean
  /** Ocupa el alto disponible de una columna flex. */
  fill?: boolean
}) {
  return (
    <div
      className={cn(
        "on-dark relative bg-sign text-sign-ink",
        hanging ? "rounded-b-sign" : "rounded-sign",
        fill && "flex-1"
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-1.5 rounded-[11px] border-2 border-sign-ink"
      />
      <div className={cn("relative px-6 py-7 sm:px-9 sm:py-9", className)}>{children}</div>
    </div>
  )
}

/** Cabecera de página: el título y, si hay, los totales confirmados. */
export function PageSign({
  title,
  lead,
  back = true,
  children,
}: {
  title: string
  lead: string
  back?: boolean
  children?: React.ReactNode
}) {
  return (
    <RoadSign
      hanging
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12",
        back && "pb-6 pt-4 sm:pb-7 sm:pt-5"
      )}
    >
      <div className="min-w-0">
        {back ? (
          <Link
            href="/home"
            className="-ml-1 mb-1 inline-flex min-h-11 items-center gap-2 rounded-control px-1 font-semibold text-sign-ink underline-offset-4 hover:underline"
          >
            <ArrowLeft aria-hidden className="size-5" />
            Volver al panel
          </Link>
        ) : null}
        <h1 className="text-balance text-3xl font-extrabold leading-[1.1] tracking-[-0.01em] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-[46ch] text-pretty text-lg leading-snug text-sign-soft">{lead}</p>
      </div>
      {children}
    </RoadSign>
  )
}
