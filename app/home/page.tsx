"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarPlus, Route } from "lucide-react"

import { formatNumber, formatSoles } from "@/lib/format"
import { cn } from "@/lib/utils"
import { AppShell } from "@/components/app-shell"
import { IncomeLedger, type Saving } from "@/components/jornadas/income-ledger"
import { MileageLedger, type TaximetroRecord } from "@/components/jornadas/mileage-ledger"
import { ActionLink } from "@/components/kit/action"
import { Toast, type ToastMessage } from "@/components/kit/notice"
import { PageSign } from "@/components/kit/road-sign"
import { ErrorState, LedgerSkeleton } from "@/components/kit/states"

type View = "ingresos" | "kilometraje"

// Los totales crecen con los meses: la cifra se adapta al ancho y a su largo.
function figureSize(value: string, hero: boolean) {
  if (!hero) return "text-[clamp(1.5rem,7.6vw,1.875rem)] sm:text-4xl"
  return value.length > 12
    ? "text-[clamp(1.75rem,10vw,2.5rem)] sm:text-5xl"
    : "text-[clamp(2.25rem,12.3vw,3rem)] sm:text-6xl"
}

function SignFigure({
  name,
  value,
  loading,
  hero = false,
}: {
  name: string
  value: string
  loading: boolean
  hero?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap justify-between gap-x-4 gap-y-2.5 border-t-2 border-sign-line py-4 first:border-t-0 first:pt-0 last:pb-0",
        hero ? "flex-col sm:flex-row sm:items-baseline" : "items-baseline [&>dd]:ml-auto"
      )}
    >
      <dt className={cn("font-bold", hero ? "text-xl sm:text-2xl" : "text-lg sm:text-xl")}>{name}</dt>
      <dd
        className={cn(
          "whitespace-nowrap font-extrabold leading-none",
          figureSize(value, hero)
        )}
      >
        {loading ? (
          <>
            <span
              aria-hidden
              className={cn(
                "block animate-pulse rounded-control bg-sign-line",
                hero ? "h-12 w-52 sm:h-[3.75rem] sm:w-72" : "h-[1.875rem] w-32 sm:h-9 sm:w-40"
              )}
            />
            <span className="sr-only">Cargando</span>
          </>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}

export default function HomePage() {
  const [savings, setSavings] = useState<Saving[]>([])
  const [taximetroRecords, setTaximetroRecords] = useState<TaximetroRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [totals, setTotals] = useState({
    kilometers: 0,
    earnings: 0
  });
  const [editId, setEditId] = useState<string | null>(null)
  const [editKm, setEditKm] = useState<string>("")
  const [editError, setEditError] = useState("")
  const [editLoading, setEditLoading] = useState(false)
  const [view, setView] = useState<View>("ingresos")
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const incomeHeading = useRef<HTMLHeadingElement>(null)
  const mileageHeading = useRef<HTMLHeadingElement>(null)
  const router = useRouter()

  const closeToast = useCallback(() => setToast(null), [])

  const handleDeleteTaximetro = async (id: string) => {
    try {
      const response = await fetch(`/api/taximetro/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (response.ok) {
        const updatedTaximetroRecords = taximetroRecords.filter(t => t.id !== id)
        setTaximetroRecords(updatedTaximetroRecords)
        const totalKm = updatedTaximetroRecords.reduce((sum, r) => sum + Number(r.kmrecord), 0)
        const totalEarnings = savings.reduce((sum, s) => sum + Number(s.IngresoNeto), 0)
        setTotals({
          kilometers: totalKm,
          earnings: totalEarnings
        })
        setToast({ tone: "success", text: "Kilómetros eliminados. Tus totales ya están al día." })
        mileageHeading.current?.focus()
        return true
      }
    } catch (error) {
      console.error("Error deleting taximetro record:", error)
    }
    setToast({ tone: "error", text: "No pudimos eliminar los kilómetros. Intenta de nuevo." })
    return false
  }

  const handleDeleteIngreso = async (id: string) => {
    try {
      const response = await fetch(`/api/ingresos/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (response.ok) {
        const updatedSavings = savings.filter(s => s.id !== id)
        setSavings(updatedSavings)
        const totalKm = taximetroRecords.reduce((sum, r) => sum + Number(r.kmrecord), 0)
        const totalEarnings = updatedSavings.reduce((sum, s) => sum + Number(s.IngresoNeto), 0)
        setTotals({
          kilometers: totalKm,
          earnings: totalEarnings
        })
        setToast({ tone: "success", text: "Jornada eliminada. Tus totales ya están al día." })
        incomeHeading.current?.focus()
        return true
      }
    } catch (error) {
      console.error("Error deleting record:", error)
    }
    setToast({ tone: "error", text: "No pudimos eliminar la jornada. Intenta de nuevo." })
    return false
  }

  const loadRecords = useCallback(async () => {
    setLoading(true)
    setLoadFailed(false)
    try {
      const res = await fetch("/api/home", { credentials: "include" })
      if (res.status === 401) {
        router.replace("/login")
        return
      }
      if (!res.ok) throw new Error(`/api/home respondió ${res.status}`)
      const data = await res.json()
      setSavings(data.savings || [])
      setTaximetroRecords(data.taximetroRecords || [])
      setTotals(data.totals || { kilometers: 0, earnings: 0 });
    } catch (error) {
      console.error("Error loading records:", error)
      setLoadFailed(true)
    }
    setLoading(false)
  }, [router])

  useEffect(() => {
    loadRecords()
  }, [loadRecords])

  const handleEditClick = (record: TaximetroRecord) => {
    setEditId(record.id)
    setEditKm(record.kmrecord.toString())
    setEditError("")
    closeToast()
  }

  const handleEditCancel = () => {
    setEditId(null)
    setEditKm("")
    setEditError("")
  }

  const handleEditSave = async () => {
    setEditError("")
    const kmValue = parseFloat(editKm)
    if (isNaN(kmValue) || kmValue <= 0) {
      setEditError("Escribe un número mayor a 0.")
      return
    }
    setEditLoading(true)
    try {
      const response = await fetch(`/api/taximetro/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ kmrecord: kmValue }),
      })
      const data = await response.json()
      if (response.ok) {
        const updatedTaximetroRecords = taximetroRecords.map((rec) =>
          rec.id === editId ? { ...rec, kmrecord: kmValue } : rec
        )
        setTaximetroRecords(updatedTaximetroRecords)
        const totalKm = updatedTaximetroRecords.reduce((sum, r) => sum + Number(r.kmrecord), 0)
        const totalEarnings = savings.reduce((sum, s) => sum + Number(s.IngresoNeto), 0)
        setTotals({
          kilometers: totalKm,
          earnings: totalEarnings
        })
        setEditId(null)
        setEditKm("")
        setToast({ tone: "success", text: `Kilómetros actualizados a ${formatNumber(kmValue, 1)} km.` })
      } else {
        setEditError(data.error || "No pudimos guardar el cambio. Intenta de nuevo.")
      }
    } catch {
      setEditError("No hay conexión. Intenta de nuevo.")
    } finally {
      setEditLoading(false)
    }
  }

  const views: { id: View; label: string; count: number }[] = [
    { id: "ingresos", label: "Ingresos", count: savings.length },
    { id: "kilometraje", label: "Kilometraje", count: taximetroRecords.length },
  ]

  return (
    <AppShell
      title="Panel"
      sign={
        <PageSign title="Tus jornadas" lead="Lo acumulado en todos tus registros." back={false}>
          <dl className="w-full lg:max-w-[34rem]">
            <SignFigure
              hero
              name="Ingreso neto"
              value={loadFailed ? "—" : formatSoles(totals.earnings)}
              loading={loading}
            />
            <SignFigure
              name="Kilómetros"
              value={loadFailed ? "—" : `${formatNumber(totals.kilometers, 1)} km`}
              loading={loading}
            />
          </dl>
        </PageSign>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:flex">
        <ActionLink href="/ingresos/registrar">
          <CalendarPlus aria-hidden className="size-5" />
          Registrar jornada
        </ActionLink>
        <ActionLink href="/taximetro" tone="plate">
          <Route aria-hidden className="size-5" />
          Registrar kilómetros
        </ActionLink>
      </div>

      {loadFailed ? (
        <div className="mt-6">
          <ErrorState
            title="No pudimos cargar tus registros"
            body="Tus datos siguen guardados. Revisa tu conexión y vuelve a intentarlo."
            onRetry={loadRecords}
          />
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Historial a mostrar"
            className="mt-6 grid grid-cols-2 rounded-panel bg-ink p-1 lg:hidden"
          >
            {views.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "min-h-11 rounded-control px-3 font-bold transition-colors duration-150",
                  view === item.id ? "bg-panel text-ink" : "text-panel"
                )}
              >
                {item.label}
                {loading ? null : <span className="ml-1.5 font-normal tabular-nums">{item.count}</span>}
              </button>
            ))}
          </div>

          <div className="mt-4 grid items-start gap-6 lg:mt-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <section
              aria-labelledby="titulo-ingresos"
              className={cn(
                "overflow-hidden rounded-panel border border-line bg-panel lg:block",
                view !== "ingresos" && "hidden"
              )}
            >
              <div className="flex items-baseline justify-between gap-3 px-5 py-4 sm:px-6">
                <h2 id="titulo-ingresos" ref={incomeHeading} tabIndex={-1} className="text-xl font-extrabold">
                  Historial de ingresos
                </h2>
                {loading || savings.length === 0 ? null : (
                  <p className="whitespace-nowrap text-[0.9375rem] text-ink-soft">
                    {savings.length} {savings.length === 1 ? "registro" : "registros"}
                  </p>
                )}
              </div>
              {loading ? (
                <LedgerSkeleton label="Cargando tus ingresos" />
              ) : (
                <IncomeLedger savings={savings} onDelete={handleDeleteIngreso} />
              )}
            </section>

            <section
              aria-labelledby="titulo-kilometraje"
              className={cn(
                "overflow-hidden rounded-panel border border-line bg-panel lg:block",
                view !== "kilometraje" && "hidden"
              )}
            >
              <div className="flex items-baseline justify-between gap-3 px-5 py-4 sm:px-6">
                <h2
                  id="titulo-kilometraje"
                  ref={mileageHeading}
                  tabIndex={-1}
                  className="text-xl font-extrabold"
                >
                  Historial de kilometraje
                </h2>
                {loading || taximetroRecords.length === 0 ? null : (
                  <p className="whitespace-nowrap text-[0.9375rem] text-ink-soft">
                    {taximetroRecords.length} {taximetroRecords.length === 1 ? "registro" : "registros"}
                  </p>
                )}
              </div>
              {loading ? (
                <LedgerSkeleton label="Cargando tus kilómetros" />
              ) : (
                <MileageLedger
                  records={taximetroRecords}
                  onDelete={handleDeleteTaximetro}
                  edit={{
                    id: editId,
                    km: editKm,
                    error: editError,
                    loading: editLoading,
                    onStart: handleEditClick,
                    onKmChange: setEditKm,
                    onSave: handleEditSave,
                    onCancel: handleEditCancel,
                  }}
                />
              )}
            </section>
          </div>
        </>
      )}

      <Toast message={toast} onClose={closeToast} />
    </AppShell>
  )
}
