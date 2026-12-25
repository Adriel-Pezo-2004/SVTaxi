import { Droplets, Fuel } from "lucide-react"

import { readFecha, todayInputValue } from "@/lib/format"
import type { UnidadConsumo, UnidadPrecio } from "@/lib/tarifa"
import type { CombustibleDelDia } from "@/lib/use-combustible"
import { Guardar } from "@/components/guardar"
import { Field, UnitSwitch } from "@/components/kit/field"

export function CamposCombustible({ combustible }: { combustible: CombustibleDelDia }) {
  const { valores, cambiar } = combustible

  return (
    <>
      <Field
        label="Consumo de combustible"
        name="consumo"
        icon={Droplets}
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        value={valores.consumo}
        onChange={(e) => cambiar({ consumo: e.target.value })}
        placeholder={valores.unidadConsumo === "litros" ? "12" : "3"}
        aside={
          <UnitSwitch
            legend="Unidad del consumo"
            name="unidadConsumo"
            value={valores.unidadConsumo}
            onChange={(unidad) => cambiar({ unidadConsumo: unidad as UnidadConsumo })}
            options={[
              { value: "litros", label: "L/100 km" },
              { value: "galones", label: "gal/100 km" },
            ]}
          />
        }
      />
      <Field
        label="Precio del combustible"
        name="precioCombustible"
        icon={Fuel}
        type="number"
        inputMode="decimal"
        min={0}
        step="0.001"
        unit="S/"
        unitName="soles"
        value={valores.precio}
        onChange={(e) => cambiar({ precio: e.target.value })}
        placeholder={valores.unidadPrecio === "litro" ? "3.897" : "14.75"}
        aside={
          <UnitSwitch
            legend="Unidad del precio"
            name="unidadPrecio"
            value={valores.unidadPrecio}
            onChange={(unidad) => cambiar({ unidadPrecio: unidad as UnidadPrecio })}
            options={[
              { value: "litro", label: "por litro" },
              { value: "galon", label: "por galón" },
            ]}
          />
        }
      />
    </>
  )
}

export function GuardarCombustible({ combustible }: { combustible: CombustibleDelDia }) {
  const fecha = combustible.fechaGuardada ? readFecha(combustible.fechaGuardada) : null
  const nota =
    fecha &&
    (fecha.iso === todayInputValue()
      ? "Ya guardaste los valores de hoy. Si los cambias, guárdalos otra vez."
      : `Son los del ${fecha.full}. Si hoy cambiaron, actualízalos y guárdalos.`)

  return <Guardar estado={combustible} etiqueta="Guardar valores de hoy" nota={nota} />
}
