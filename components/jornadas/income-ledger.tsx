"use client"

import Link from "next/link"
import { CalendarPlus, Pencil } from "lucide-react"

import { formatSoles, groupByMonth, readFecha } from "@/lib/format"
import { cn } from "@/lib/utils"
import { ActionLink, iconActionClass } from "@/components/kit/action"
import { EmptyState } from "@/components/kit/states"
import {
  DayBlock,
  DeletePrompt,
  DeleteTrigger,
  MonthHeading,
  useDeleteConfirm,
} from "@/components/jornadas/ledger-parts"

export type Saving = {
  id: string
  fecha: string
  IngresoTotal: number
  gastoGaso: number
  gastoComision: number
  IngresoNeto: number
  userId: string
}

/** Cómo se reparte lo cobrado: neto, gasolina y comisión. */
function SplitBar({ saving }: { saving: Saving }) {
  const parts = [
    { name: "Neto", value: Math.max(Number(saving.IngresoNeto), 0), color: "bg-data-net" },
    { name: "Gasolina", value: Number(saving.gastoGaso), color: "bg-data-fuel" },
    { name: "Comisión", value: Number(saving.gastoComision), color: "bg-data-fee" },
  ].filter((part) => part.value > 0)
  const sum = parts.reduce((total, part) => total + part.value, 0)

  if (sum === 0) return <div aria-hidden className="h-2 rounded-full bg-line" />

  return (
    <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
      {parts.map((part) => (
        <span
          key={part.name}
          title={`${part.name}: ${Math.round((part.value / sum) * 100)}%`}
          className={cn("h-full min-w-1", part.color)}
          style={{ flexGrow: part.value, flexBasis: 0 }}
        />
      ))}
    </div>
  )
}

function Amount({ name, value, swatch }: { name: string; value: number; swatch?: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap min-[360px]:flex-col min-[360px]:gap-0.5 sm:flex-row sm:gap-1.5">
      <dt className="flex items-center gap-1.5 text-ink-soft">
        {swatch ? <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", swatch)} /> : null}
        {name}
      </dt>
      <dd className="font-semibold tabular-nums">{formatSoles(Number(value))}</dd>
    </div>
  )
}

function IncomeRow({ saving, onDelete }: { saving: Saving; onDelete: (id: string) => Promise<boolean> }) {
  const removal = useDeleteConfirm(() => onDelete(saving.id))
  const when = readFecha(saving.fecha)?.full ?? "sin fecha"
  const net = Number(saving.IngresoNeto)

  return (
    <li className="border-t border-line px-5 py-4 first:border-t-0 sm:px-6">
      <div className="flex items-start gap-4 sm:gap-5">
        <DayBlock fecha={saving.fecha} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 pt-0.5 leading-none">
              <span className="flex items-center gap-1.5 text-[0.9375rem] text-ink-soft">
                <span
                  aria-hidden
                  className={cn("size-2.5 rounded-[3px]", net < 0 ? "bg-alert" : "bg-data-net")}
                />
                {net < 0 ? "Pérdida" : "Neto"}
              </span>
              <span
                className={cn(
                  "mt-1.5 block text-2xl font-extrabold leading-none tabular-nums",
                  net < 0 ? "text-alert" : "text-ink"
                )}
              >
                {formatSoles(net)}
              </span>
            </p>
            <div className="-mr-2.5 flex">
              <Link
                href={`/ingresos/editar/${saving.id}`}
                aria-label={`Editar jornada del ${when}`}
                title="Editar jornada"
                className={iconActionClass}
              >
                <Pencil aria-hidden />
              </Link>
              <DeleteTrigger state={removal} label={`Eliminar jornada del ${when}`} />
            </div>
          </div>
          <div className="mt-3">
            <SplitBar saving={saving} />
          </div>
          <dl className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] min-[360px]:justify-between min-[360px]:gap-x-2 sm:justify-start sm:gap-x-5">
            <Amount name="Total" value={saving.IngresoTotal} />
            <Amount name="Gasolina" value={saving.gastoGaso} swatch="bg-data-fuel" />
            <Amount name="Comisión" value={saving.gastoComision} swatch="bg-data-fee" />
          </dl>
        </div>
      </div>
      {removal.confirming ? (
        <DeletePrompt state={removal} question={`¿Eliminar la jornada del ${when}?`} />
      ) : null}
    </li>
  )
}

export function IncomeLedger({
  savings,
  onDelete,
}: {
  savings: Saving[]
  onDelete: (id: string) => Promise<boolean>
}) {
  if (savings.length === 0) {
    return (
      <EmptyState
        icon={CalendarPlus}
        title="Aún no hay jornadas"
        body="Registra lo que cobraste hoy, la gasolina y la comisión. Aquí verás cuánto te queda cada día."
        action={<ActionLink href="/ingresos/registrar">Registrar mi primera jornada</ActionLink>}
      />
    )
  }

  return (
    <>
      {groupByMonth(savings).map((month) => (
        <section key={month.key}>
          <MonthHeading
            label={month.label}
            count={`${month.items.length} ${month.items.length === 1 ? "jornada" : "jornadas"}`}
            total={formatSoles(month.items.reduce((sum, item) => sum + Number(item.IngresoNeto), 0))}
          />
          <ul>
            {month.items.map((saving) => (
              <IncomeRow key={saving.id} saving={saving} onDelete={onDelete} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
