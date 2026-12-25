"use client"

import { CalendarDays, Flag, MapPin, Percent, Route, Target } from "lucide-react"

import { formatNumber, formatSoles } from "@/lib/format"
import { calcularTarifa } from "@/lib/tarifa"
import { useCombustible } from "@/lib/use-combustible"
import { errorPorcentaje, useMeta } from "@/lib/use-meta"
import { cn } from "@/lib/utils"
import { AppShell } from "@/components/app-shell"
import { CamposCombustible, GuardarCombustible } from "@/components/combustible"
import { Guardar } from "@/components/guardar"
import { Field } from "@/components/kit/field"
import { Meter, Workbench } from "@/components/kit/meter"
import { PageSign } from "@/components/kit/road-sign"
import { Panel } from "@/components/kit/states"

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-5 w-full text-xl font-extrabold">{legend}</legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  )
}

function Tariff({ name, rate, formula }: { name: string; rate: number; formula: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <dt className="font-bold">{name}</dt>
      <dd className="whitespace-nowrap text-2xl font-extrabold tabular-nums">{formatSoles(rate, 3)}</dd>
      <dd className="col-span-2 text-right text-[0.9375rem] tabular-nums text-ink-soft">{formula}</dd>
    </div>
  )
}

function Line({ name, value, strong }: { name: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 first:border-t-0 first:pt-0 last:pb-0">
      <dt className={cn(strong ? "font-bold" : "text-ink-soft")}>{name}</dt>
      <dd className="whitespace-nowrap font-bold tabular-nums">{value}</dd>
    </div>
  )
}

export default function CalculadoraPage() {
  const meta = useMeta()
  const { metaMensual, diasTrabajo, comision, kmDia, porcentajeRecogida, porcentajeViaje } = meta.valores
  const combustible = useCombustible()
  const { costoPorKm } = combustible

  const {
    kmRecogida,
    kmViaje,
    gastoGasDia,
    metaNetaDia,
    ingresoBrutoDia,
    comisionApp,
    precioKmRecogida,
    precioKmViaje,
    precioKmTotal,
    gananciaEquivalente,
  } = calcularTarifa({
    metaMensual: Number(metaMensual) || 0,
    diasTrabajo: Number(diasTrabajo) || 0,
    comision: Number(comision) || 0,
    costoPorKm,
    kmDia: Number(kmDia) || 0,
    porcentajeRecogida: porcentajeRecogida === "" ? NaN : Number(porcentajeRecogida),
  })
  const hayTarifa = Number.isFinite(precioKmTotal)

  const formula = (km: number, rate: number) =>
    `${formatNumber(km, 1)} km × ${formatNumber(rate, 3)} = ${formatSoles(km * rate)} al día`

  return (
    <AppShell
      title="Calculadora"
      sign={
        <PageSign
          title="Calculadora de tarifas"
          lead="Cuánto cobrar por kilómetro para llegar a tu meta del mes."
        />
      }
    >
      <Workbench
        form={
          <Panel className="space-y-8">
            <Group legend="Tu meta">
              <Field
                label="Meta neta mensual"
                name="metaMensual"
                icon={Target}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                unit="S/"
                unitName="soles"
                value={metaMensual}
                onChange={(e) => meta.cambiar({ metaMensual: e.target.value })}
                placeholder="3000"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Días de trabajo"
                  name="diasTrabajo"
                  icon={CalendarDays}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={31}
                  unit="días"
                  unitSide="end"
                  value={diasTrabajo}
                  onChange={(e) => meta.cambiar({ diasTrabajo: e.target.value })}
                  placeholder="20"
                />
                <Field
                  label="Comisión de la app"
                  name="comision"
                  icon={Percent}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.01"
                  unit="%"
                  unitName="porcentaje"
                  unitSide="end"
                  value={comision}
                  onChange={(e) => meta.cambiar({ comision: e.target.value })}
                  placeholder="15"
                />
              </div>
            </Group>

            <Group legend="Tus kilómetros">
              <Field
                label="Kilómetros por día"
                name="kmDia"
                icon={Route}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.1"
                unit="km"
                unitName="kilómetros"
                unitSide="end"
                value={kmDia}
                onChange={(e) => meta.cambiar({ kmDia: e.target.value })}
                placeholder="150"
                hint="Todo lo que manejas en un día normal, con y sin cliente."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Recogida"
                  name="porcentajeRecogida"
                  icon={MapPin}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="1"
                  unit="%"
                  unitName="porcentaje"
                  unitSide="end"
                  value={porcentajeRecogida}
                  onChange={(e) => meta.cambiarRecogida(e.target.value)}
                  placeholder="30"
                  error={errorPorcentaje(porcentajeRecogida)}
                  hint="Hasta llegar al cliente."
                />
                <Field
                  label="Viaje"
                  name="porcentajeViaje"
                  icon={Flag}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="1"
                  unit="%"
                  unitName="porcentaje"
                  unitSide="end"
                  value={porcentajeViaje}
                  onChange={(e) => meta.cambiarViaje(e.target.value)}
                  placeholder="70"
                  error={errorPorcentaje(porcentajeViaje)}
                  hint="Con el cliente a bordo."
                />
              </div>
              <Guardar
                estado={meta}
                etiqueta="Guardar meta y kilómetros"
                nota={meta.hayGuardado ? "Ya están guardados. Si los cambias, guárdalos otra vez." : null}
              />
            </Group>

            <Group legend="Tu combustible de hoy">
              <CamposCombustible combustible={combustible} />
              <GuardarCombustible combustible={combustible} />
            </Group>
          </Panel>
        }
        meter={
          <Meter
            label="Tarifa total"
            unitName="por kilómetro"
            unit="S/"
            value={hayTarifa ? formatNumber(precioKmTotal, 3) : null}
            sources="metaMensual diasTrabajo comision consumo precioCombustible kmDia porcentajeRecogida porcentajeViaje"
          >
            <p className="tabular-nums">
              {hayTarifa
                ? formula(Number(kmDia), precioKmTotal)
                : "Completa tu meta, tu combustible y tus kilómetros."}
            </p>
          </Meter>
        }
        details={
          <div className="space-y-5">
            <Panel>
              <h2 className="mb-4 text-xl font-extrabold">Tarifas por kilómetro</h2>
              <dl>
                <Tariff
                  name="Viaje con cliente"
                  rate={precioKmViaje}
                  formula={formula(kmViaje, precioKmViaje)}
                />
                <Tariff
                  name="Recogida"
                  rate={precioKmRecogida}
                  formula={formula(kmRecogida, precioKmRecogida)}
                />
              </dl>
              <p className="mt-5 border-t border-line pt-4 text-pretty text-[0.9375rem] text-ink-soft">
                La recogida cobra el 80% de su costo por km. El viaje con cliente cubre el resto de la
                gasolina, la comisión de la app y tu ganancia.
              </p>
              {hayTarifa ? (
                <p className="mt-3 text-pretty text-[0.9375rem] text-ink-soft">
                  Para llegar a tu meta desde Carrera, usa allí una ganancia de{" "}
                  <span className="whitespace-nowrap font-bold text-ink">
                    {formatNumber(Math.ceil(gananciaEquivalente), 0)}%
                  </span>{" "}
                  sobre la gasolina.
                </p>
              ) : null}
            </Panel>
            <Panel>
              <h2 className="mb-4 text-xl font-extrabold">Resumen diario</h2>
              <dl>
                <Line name="Meta neta diaria" value={formatSoles(metaNetaDia)} />
                <Line name="Kilómetros totales" value={`${formatNumber(Number(kmDia) || 0)} km`} />
                <Line name="Costo por km" value={formatSoles(costoPorKm, 4)} />
                <Line name="Gasto de gasolina" value={formatSoles(gastoGasDia)} />
                <Line name={`Comisión de la app (${comision || "0"}%)`} value={formatSoles(comisionApp)} />
                <Line name="Ingreso bruto" value={formatSoles(ingresoBrutoDia)} strong />
              </dl>
            </Panel>
          </div>
        }
      />
    </AppShell>
  )
}
