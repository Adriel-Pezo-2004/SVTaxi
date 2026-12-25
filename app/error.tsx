"use client"

import { useEffect } from "react"

import { BRAND } from "@/lib/brand"
import { ActionLink } from "@/components/kit/action"
import { ErrorState } from "@/components/kit/states"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center p-4">
      <title>{`Algo falló · ${BRAND.name}`}</title>
      <ErrorState
        title="Esta pantalla dejó de funcionar"
        body="Lo que ya guardaste no se perdió. Vuelve a intentarlo o regresa a tu panel."
        onRetry={reset}
      >
        <ActionLink href="/home" tone="plate">
          Ir al panel
        </ActionLink>
      </ErrorState>
    </main>
  )
}
