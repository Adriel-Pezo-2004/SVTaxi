"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, X } from "lucide-react"

import { cn } from "@/lib/utils"

type Tone = "success" | "error"

const STYLES: Record<Tone, string> = {
  success: "border-earn bg-earn-soft",
  error: "border-alert bg-alert-soft",
}

function ToneIcon({ tone }: { tone: Tone }) {
  return tone === "success" ? (
    <CircleCheck aria-hidden className="mt-px size-5 shrink-0 text-earn" />
  ) : (
    <CircleAlert aria-hidden className="mt-px size-5 shrink-0 text-alert" />
  )
}

/** Resultado de una acción, dentro del formulario que la originó. */
export function Notice({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-control border-2 px-4 py-3 text-ink", STYLES[tone])}
    >
      <ToneIcon tone={tone} />
      <div className="min-w-0 font-semibold leading-snug">{children}</div>
    </div>
  )
}

export type ToastMessage = { tone: Tone; text: string }

/**
 * Aviso breve para acciones sobre una lista. Los éxitos se retiran solos; los
 * errores se quedan hasta que la persona los cierra.
 */
export function Toast({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  React.useEffect(() => {
    if (message?.tone !== "success") return
    const timer = window.setTimeout(onClose, 5000)
    return () => window.clearTimeout(timer)
  }, [message, onClose])

  return (
    <div
      aria-live={message?.tone === "error" ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-40 flex justify-center md:inset-x-auto md:bottom-6 md:right-6 md:top-auto"
    >
      {message ? (
        <div className="on-dark pointer-events-auto flex w-full max-w-md animate-rise items-center gap-3 rounded-panel border-2 border-meter-edge bg-meter py-2 pl-4 pr-2 text-meter-ink">
          {message.tone === "success" ? (
            <CircleCheck aria-hidden className="size-5 shrink-0 text-meter-good" />
          ) : (
            <CircleAlert aria-hidden className="size-5 shrink-0 text-meter-bad" />
          )}
          <p className="min-w-0 flex-1 py-1 font-semibold leading-snug">{message.text}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-control text-meter-soft hover:text-meter-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
