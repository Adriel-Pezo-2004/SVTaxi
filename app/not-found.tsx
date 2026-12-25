import { BRAND } from "@/lib/brand"
import { ActionLink } from "@/components/kit/action"
import { RoadSign } from "@/components/kit/road-sign"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center p-4">
      <title>{`Página no encontrada · ${BRAND.name}`}</title>
      <RoadSign className="sm:px-12 sm:py-12">
        <h1 className="text-balance text-4xl font-extrabold leading-[1.1]">Esta ruta no existe</h1>
        <p className="mt-3 text-pretty text-lg text-sign-soft">
          La dirección cambió o tiene un error. Desde tu panel llegas a todo lo demás.
        </p>
        <ActionLink href="/home" className="mt-7">
          Ir al panel
        </ActionLink>
      </RoadSign>
    </main>
  )
}
