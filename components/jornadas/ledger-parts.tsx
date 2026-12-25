"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

import { readFecha } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Action, IconAction } from "@/components/kit/action"

/** Día en grande; el mes y el año ya están en el encabezado del grupo. */
export function DayBlock({ fecha }: { fecha: string }) {
  const parts = readFecha(fecha)
  if (!parts) return <span className="w-11 text-sm text-ink-soft">Sin fecha</span>

  return (
    <time dateTime={parts.iso} className="block w-11 shrink-0">
      <span className="sr-only">{parts.full}</span>
      <span aria-hidden className="block text-[0.9375rem] leading-none text-ink-soft">
        {parts.weekdayShort}
      </span>
      <span aria-hidden className="mt-1.5 block text-[1.75rem] font-extrabold leading-none tabular-nums">
        {parts.day}
      </span>
    </time>
  )
}

export function MonthHeading({
  label,
  count,
  total,
}: {
  label: string
  count: string
  total: string
}) {
  return (
    <div className="flex items-baseline gap-3 border-y border-line bg-sunken px-5 py-2.5 sm:px-6">
      <h3 className="font-bold">{label}</h3>
      <span className="text-[0.9375rem] text-ink-soft">{count}</span>
      <span className="ml-auto whitespace-nowrap font-bold tabular-nums">{total}</span>
    </div>
  )
}

/**
 * Botones de una fila. Eliminar pide confirmación en la misma fila y el foco
 * vuelve al botón si la persona se arrepiente.
 */
export function useDeleteConfirm(onDelete: () => Promise<boolean>) {
  const [confirming, setConfirming] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const cancel = () => {
    setConfirming(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  const confirm = async () => {
    setDeleting(true)
    const removed = await onDelete()
    if (!removed) {
      setDeleting(false)
      cancel()
    }
  }

  return { confirming, deleting, triggerRef, open: () => setConfirming(true), cancel, confirm }
}

type DeleteConfirm = ReturnType<typeof useDeleteConfirm>

export function DeleteTrigger({ state, label }: { state: DeleteConfirm; label: string }) {
  return (
    <IconAction
      ref={state.triggerRef}
      label={label}
      onClick={state.open}
      aria-expanded={state.confirming}
      className="hover:text-alert"
    >
      <Trash2 aria-hidden />
    </IconAction>
  )
}

export function DeletePrompt({
  state,
  question,
  className,
}: {
  state: DeleteConfirm
  question: string
  className?: string
}) {
  const keepRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    keepRef.current?.focus()
  }, [])

  return (
    <div
      role="group"
      aria-label={question}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !state.deleting) state.cancel()
      }}
      className={cn(
        "mt-4 flex animate-rise flex-col gap-3 rounded-control bg-alert-soft p-3 sm:flex-row sm:items-center sm:pl-4",
        className
      )}
    >
      <p className="min-w-0 flex-1 text-pretty font-semibold leading-snug">{question}</p>
      <div className="flex gap-2">
        <Action
          ref={keepRef}
          tone="plate"
          onClick={state.cancel}
          disabled={state.deleting}
          className="min-h-11 flex-1 px-4 sm:flex-none"
        >
          Conservar
        </Action>
        <Action
          tone="danger"
          busy={state.deleting}
          busyLabel="Eliminando…"
          onClick={state.confirm}
          className="min-h-11 flex-1 px-4 sm:flex-none"
        >
          Eliminar
        </Action>
      </div>
    </div>
  )
}
