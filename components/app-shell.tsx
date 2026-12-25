"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Calculator,
  CalendarPlus,
  CarTaxiFront,
  ClipboardList,
  Loader2,
  LogOut,
  Route,
  type LucideIcon,
} from "lucide-react"

import { BRAND } from "@/lib/brand"
import { cn } from "@/lib/utils"
import { Wordmark } from "@/components/brand"
import { Toast, type ToastMessage } from "@/components/kit/notice"

type Stop = { href: string; label: string; icon: LucideIcon; section?: string }

const STOPS: Stop[] = [
  { href: "/home", label: "Panel", icon: ClipboardList },
  { href: "/ingresos/registrar", label: "Jornada", icon: CalendarPlus, section: "/ingresos" },
  { href: "/taximetro", label: "Kilómetros", icon: Route },
  { href: "/cobro", label: "Carrera", icon: CarTaxiFront },
  { href: "/calculadora", label: "Calculadora", icon: Calculator },
]

function currentState(stop: Stop, pathname: string) {
  if (pathname === stop.href) return "page" as const
  if (stop.section && pathname.startsWith(stop.section)) return "true" as const
  return undefined
}

function LogoutButton({ onError }: { onError: (message: ToastMessage) => void }) {
  const router = useRouter()
  const [leaving, setLeaving] = React.useState(false)

  const handleLogout = async () => {
    setLeaving(true)
    try {
      const response = await fetch("/api/logout", { method: "POST", credentials: "include" })
      if (!response.ok) throw new Error(`Logout respondió ${response.status}`)
      router.replace("/login")
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
      setLeaving(false)
      onError({ tone: "error", text: "No pudimos cerrar tu sesión. Intenta de nuevo." })
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={leaving}
      title="Cerrar sesión"
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control px-3 font-semibold text-beam-soft transition-colors duration-150 hover:text-beam-ink disabled:opacity-70"
    >
      {leaving ? (
        <Loader2 aria-hidden className="size-5 animate-spin" />
      ) : (
        <LogOut aria-hidden className="size-5" />
      )}
      <span className="md:sr-only lg:not-sr-only">{leaving ? "Cerrando…" : "Cerrar sesión"}</span>
    </button>
  )
}

/**
 * Estructura de las páginas de trabajo: la viga oscura sostiene la navegación y
 * de ella cuelga el letrero de cada página.
 */
export function AppShell({
  title,
  sign,
  children,
}: {
  title: string
  sign: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [toast, setToast] = React.useState<ToastMessage | null>(null)
  const closeToast = React.useCallback(() => setToast(null), [])

  return (
    <>
      <title>{`${title} · ${BRAND.name}`}</title>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-control bg-lamp px-4 py-3 font-bold text-lamp-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Saltar al contenido
      </a>

      <header className="on-dark bg-beam text-beam-ink">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/home" className="rounded-control py-2">
            <Wordmark />
            <span className="sr-only">, ir al panel</span>
          </Link>

          <nav aria-label="Principal" className="hidden h-full md:block">
            <ul className="flex h-full items-end">
              {STOPS.map((stop) => {
                const current = currentState(stop, pathname)
                return (
                  <li key={stop.href}>
                    <Link
                      href={stop.href}
                      aria-current={current}
                      className={cn(
                        "flex h-12 items-center gap-2 rounded-t-[10px] px-3 font-bold transition-colors duration-150 lg:px-4",
                        current ? "bg-sign text-sign-ink" : "text-beam-soft hover:text-beam-ink"
                      )}
                    >
                      <stop.icon aria-hidden className="hidden size-5 shrink-0 lg:block" />
                      {stop.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <LogoutButton onError={setToast} />
        </div>
      </header>

      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto max-w-6xl px-3 pb-32 outline-none sm:px-6 md:pb-20"
      >
        {sign}
        <div className="mt-5 sm:mt-7">{children}</div>
      </main>

      <nav
        aria-label="Principal"
        className="on-dark fixed inset-x-0 bottom-0 z-30 bg-beam pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-5">
          {STOPS.map((stop) => {
            const current = currentState(stop, pathname)
            return (
              <li key={stop.href}>
                <Link
                  href={stop.href}
                  aria-current={current}
                  className={cn(
                    "flex h-[4.25rem] flex-col items-center justify-center gap-1.5 text-[0.6875rem] font-bold leading-none tracking-tight -outline-offset-4 min-[360px]:text-xs min-[360px]:tracking-normal",
                    current ? "bg-sign text-sign-ink" : "text-beam-soft"
                  )}
                >
                  <stop.icon aria-hidden className="size-6" strokeWidth={current ? 2.25 : 1.75} />
                  {stop.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <Toast message={toast} onClose={closeToast} />
    </>
  )
}
