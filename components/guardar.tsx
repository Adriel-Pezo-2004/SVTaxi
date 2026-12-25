import { Save } from "lucide-react"

import { Action } from "@/components/kit/action"
import { Notice } from "@/components/kit/notice"

type GuardarProps = {
  estado: { guardar: () => void; guardando: boolean; error: string; exito: string }
  etiqueta: string
  /** Qué está guardado ahora. Se oculta mientras se muestra el aviso de éxito. */
  nota?: string | null
}

/** Botón de guardar con su resultado debajo. */
export function Guardar({ estado, etiqueta, nota }: GuardarProps) {
  const { guardar, guardando, error, exito } = estado

  return (
    <div className="space-y-3">
      <Action tone="plate" busy={guardando} onClick={guardar} className="w-full">
        <Save aria-hidden className="size-5" />
        {etiqueta}
      </Action>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {exito ? <Notice tone="success">{exito}</Notice> : null}
      {nota && !exito ? <p className="text-pretty text-[0.9375rem] text-ink-soft">{nota}</p> : null}
    </div>
  )
}
