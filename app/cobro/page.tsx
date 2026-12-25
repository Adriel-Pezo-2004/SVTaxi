"use client"

import { useState } from "react"
import { Flag, MapPin, TrendingUp } from "lucide-react"

import { formatNumber, formatSoles } from "@/lib/format"
import { calcularCobro } from "@/lib/tarifa"
import { useCombustible } from "@/lib/use-combustible"
import { AppShell } from "@/components/app-shell"
import { CamposCombustible, GuardarCombustible } from "@/components/combustible"
import { Field } from "@/components/kit/field"
import { Meter, Workbench } from "@/components/kit/meter"
import { PageSign } from "@/components/kit/road-sign"
import { Panel } from "@/components/kit/states"

export default function CobroPage() {
  const [kmRecogida, setKmRecogida] = useState("")
  const [kmViaje, setKmViaje] = useState("")
  const combustible = useCombustible()
  const { valores, cambiar, costoPorKm } = combustible

  const { km, gasolina, montoGanancia, total } = calcularCobro({
    costoPorKm,
    kmRecogida: Number(kmRecogida) || 0,
    kmViaje: Number(kmViaje) || 0,
    ganancia: Number(valores.ganancia) || 0,
  })

  // Sin estos valores el total sería engañoso: cobraría solo la gasolina, o nada
  const faltanValores = costoPorKm <= 0 || valores.ganancia === ""

  return (
    <AppShell
      title="Carrera"
      sign={<PageSign title="Cobrar una carrera" lead="Escribe los kilómetros y te decimos cuánto cobrar." />}
    >
      <Workbench
        form={
          <div className="space-y-5">
            <Panel className="space-y-6">
              <h2 className="text-xl font-extrabold">La carrera</h2>
              <Field
                label="Recogida: hasta llegar al pasajero"
                id="km-recogida"
                name="kmRecogida"
                icon={MapPin}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                unit="km"
                unitName="kilómetros"
                unitSide="end"
                value={kmRecogida}
                onChange={(e) => setKmRecogida(e.target.value)}
                placeholder="2.5"
              />
              <Field
                label="Viaje: con el pasajero a bordo"
                id="km-viaje"
                name="kmViaje"
                icon={Flag}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                unit="km"
                unitName="kilómetros"
                unitSide="end"
                value={kmViaje}
                onChange={(e) => setKmViaje(e.target.value)}
                placeholder="8.3"
              />
            </Panel>
            <Panel className="space-y-6">
              <h2 className="text-xl font-extrabold">Tus valores del día</h2>
              <CamposCombustible combustible={combustible} />
              <Field
                label="Ganancia sobre la gasolina"
                name="ganancia"
                icon={TrendingUp}
                type="number"
                inputMode="decimal"
                min={0}
                step="1"
                unit="%"
                unitName="porcentaje"
                unitSide="end"
                value={valores.ganancia}
                onChange={(e) => cambiar({ ganancia: e.target.value })}
                placeholder="250"
                hint="Con 100% cobras el doble de lo que gastas. La calculadora te dice cuál necesitas para tu meta."
              />
              <GuardarCombustible combustible={combustible} />
            </Panel>
          </div>
        }
        meter={
          <Meter
            label="Total a cobrar"
            unit="S/"
            value={faltanValores ? null : formatNumber(total)}
            sources="km-recogida km-viaje consumo precioCombustible ganancia"
          >
            <p className="tabular-nums">
              {faltanValores
                ? "Completa el consumo, el precio y tu ganancia."
                : `${formatNumber(km, 1)} km: ${formatSoles(gasolina)} de gasolina + ${formatSoles(montoGanancia)} de ganancia`}
            </p>
          </Meter>
        }
        details={
          <p className="text-pretty px-1 text-ink-soft">
            <span className="font-bold text-ink">Cómo se calcula:</span> la gasolina que gastas en la recogida
            y el viaje, más tu porcentaje de ganancia.
            {costoPorKm > 0 ? ` Cada kilómetro te cuesta ${formatSoles(costoPorKm, 3)} de gasolina.` : null}
          </p>
        }
      />
    </AppShell>
  )
}
