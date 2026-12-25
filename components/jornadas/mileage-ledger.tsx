"use client"

import * as React from "react"
import { Check, Pencil, Route, X } from "lucide-react"

import { formatNumber, groupByMonth, readFecha } from "@/lib/format"
import { Action, ActionLink, IconAction } from "@/components/kit/action"
import { Field } from "@/components/kit/field"
import { EmptyState } from "@/components/kit/states"
import {
  DayBlock,
  DeletePrompt,
  DeleteTrigger,
  MonthHeading,
  useDeleteConfirm,
} from "@/components/jornadas/ledger-parts"

export type TaximetroRecord = {
  id: string
  fecha: string
  kmrecord: number
  createdAt: string
  userId: string
}

/** Edición en la fila. El estado vive en la página, igual que los totales. */
export type MileageEdit = {
  id: string | null
  km: string
  error: string
  loading: boolean
  onStart: (record: TaximetroRecord) => void
  onKmChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
}

const editButtonId = (id: string) => `editar-km-${id}`

function MileageRow({
  record,
  longest,
  edit,
  onDelete,
}: {
  record: TaximetroRecord
  longest: number
  edit: MileageEdit
  onDelete: (id: string) => Promise<boolean>
}) {
  const removal = useDeleteConfirm(() => onDelete(record.id))
  const when = readFecha(record.fecha)?.full ?? "sin fecha"
  const km = Number(record.kmrecord)
  const isEditing = edit.id === record.id

  return (
    <li className="border-t border-line px-5 py-4 first:border-t-0 sm:px-6">
      <div className="flex items-start gap-4 sm:gap-5">
        <DayBlock fecha={record.fecha} />
        {isEditing ? (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              edit.onSave()
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !edit.loading) edit.onCancel()
            }}
            className="min-w-0 flex-1 space-y-3"
          >
            <Field
              label="Kilómetros"
              name="editKm"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.1}
              unit="km"
              unitSide="end"
              value={edit.km}
              onChange={(event) => edit.onKmChange(event.target.value)}
              error={edit.error || undefined}
              disabled={edit.loading}
              autoFocus
            />
            <div className="flex flex-wrap gap-2">
              <Action type="submit" busy={edit.loading} className="min-h-11 flex-1 px-4">
                <Check aria-hidden className="size-5" />
                Guardar
              </Action>
              <Action
                tone="plate"
                onClick={edit.onCancel}
                disabled={edit.loading}
                className="min-h-11 flex-1 px-4"
              >
                <X aria-hidden className="size-5" />
                Cancelar
              </Action>
            </div>
          </form>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-2xl font-extrabold leading-none tabular-nums">
                {formatNumber(km, 1)} <span className="text-base font-semibold text-ink-soft">km</span>
              </p>
              <div className="-my-1 -mr-2.5 flex">
                <IconAction
                  id={editButtonId(record.id)}
                  label={`Editar kilómetros del ${when}`}
                  onClick={() => edit.onStart(record)}
                >
                  <Pencil aria-hidden />
                </IconAction>
                <DeleteTrigger state={removal} label={`Eliminar kilómetros del ${when}`} />
              </div>
            </div>
            <div aria-hidden className="mt-2 h-2">
              <span
                className="block h-full min-w-1 rounded-r-[4px] bg-ink-soft"
                style={{ width: `${longest > 0 ? (km / longest) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}
      </div>
      {removal.confirming && !isEditing ? (
        <DeletePrompt state={removal} question={`¿Eliminar los kilómetros del ${when}?`} />
      ) : null}
    </li>
  )
}

export function MileageLedger({
  records,
  edit,
  onDelete,
}: {
  records: TaximetroRecord[]
  edit: MileageEdit
  onDelete: (id: string) => Promise<boolean>
}) {
  // Al cerrar la edición, el foco vuelve al botón que la abrió.
  const lastEdited = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (edit.id) {
      lastEdited.current = edit.id
    } else if (lastEdited.current) {
      document.getElementById(editButtonId(lastEdited.current))?.focus()
      lastEdited.current = null
    }
  }, [edit.id])

  if (records.length === 0) {
    return (
      <EmptyState
        icon={Route}
        title="Aún no hay kilómetros"
        body="Anota lo que recorriste en el día para comparar tus jornadas."
        action={<ActionLink href="/taximetro">Registrar kilómetros</ActionLink>}
      />
    )
  }

  const longest = Math.max(...records.map((record) => Number(record.kmrecord)))

  return (
    <>
      {groupByMonth(records).map((month) => (
        <section key={month.key}>
          <MonthHeading
            label={month.label}
            count={`${month.items.length} ${month.items.length === 1 ? "registro" : "registros"}`}
            total={`${formatNumber(
              month.items.reduce((sum, item) => sum + Number(item.kmrecord), 0),
              1
            )} km`}
          />
          <ul>
            {month.items.map((record) => (
              <MileageRow
                key={record.id}
                record={record}
                longest={longest}
                edit={edit}
                onDelete={onDelete}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
