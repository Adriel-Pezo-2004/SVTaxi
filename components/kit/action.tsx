import * as React from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * lamp   → acción principal: placa amarilla con filete negro, como una señal de aviso
 * plate  → acción secundaria sobre superficies claras
 * sign   → acción secundaria sobre el letrero verde
 * danger → confirmar una eliminación
 */
type Tone = "lamp" | "plate" | "sign" | "danger"

const TONES: Record<Tone, string> = {
  lamp: "bg-lamp text-lamp-ink shadow-keyline hover:bg-lamp-strong",
  plate: "border-2 border-edge bg-panel text-ink hover:border-ink hover:bg-sunken",
  sign: "border-2 border-sign-ink bg-sign text-sign-ink hover:bg-sign-strong",
  danger: "bg-alert text-alert-ink hover:bg-alert-strong",
}

function plateClass(tone: Tone, className?: string) {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-control px-5 py-2.5 text-center text-base font-bold leading-tight",
    "transition-colors duration-150 active:translate-y-px",
    "disabled:cursor-not-allowed disabled:opacity-70 disabled:active:translate-y-0",
    TONES[tone],
    className
  )
}

type ActionProps = React.ComponentProps<"button"> & {
  tone?: Tone
  busy?: boolean
  busyLabel?: string
}

export function Action({
  tone = "lamp",
  busy = false,
  busyLabel = "Guardando…",
  type = "button",
  disabled,
  className,
  children,
  ...props
}: ActionProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={plateClass(tone, className)}
      {...props}
    >
      {busy ? (
        <>
          <Loader2 aria-hidden className="size-5 shrink-0 animate-spin" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}

type ActionLinkProps = React.ComponentProps<typeof Link> & { tone?: Tone }

export function ActionLink({ tone = "lamp", className, ...props }: ActionLinkProps) {
  return <Link className={plateClass(tone, className)} {...props} />
}

type IconActionProps = React.ComponentProps<"button"> & { label: string }

/** Botón de solo icono: 44 × 44 px y nombre accesible obligatorio. */
export function IconAction({ label, className, type = "button", ...props }: IconActionProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(iconActionClass, className)}
      {...props}
    />
  )
}

export const iconActionClass =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-control text-ink-soft transition-colors duration-150 hover:bg-sunken hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-5"
