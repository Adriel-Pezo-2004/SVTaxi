import { cn } from "@/lib/utils"

/** Farol de techo con las letras SV. Se lee junto a "Taxi": SV·Taxi. */
export function RoofLight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" aria-hidden className={className}>
      <path d="M10.6 2h26.8a4 4 0 0 1 3.9 3.1L45.6 24H2.4L6.7 5.1A4 4 0 0 1 10.6 2Z" fill="#FFBE1A" />
      <path d="M1 26h46v3a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-3Z" fill="#F4F7F5" />
      <g fill="none" stroke="#13201B" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M21 7.5h-5.2a2.7 2.7 0 0 0 0 5.6h2.4a2.7 2.7 0 0 1 0 5.6h-5.4" />
        <path d="m26.4 7.5 4.3 11.2L35 7.5" />
      </g>
    </svg>
  )
}

export function Wordmark({ className, size = "md" }: { className?: string; size?: "md" | "xl" }) {
  return (
    <span className={cn("inline-flex items-center", size === "xl" ? "gap-4" : "gap-2.5", className)}>
      <RoofLight className={size === "xl" ? "h-14 w-auto sm:h-20" : "h-7 w-auto"} />
      <span className="sr-only">SVTaxi</span>
      <span
        aria-hidden
        className={cn(
          "translate-y-[0.06em] font-extrabold leading-none tracking-[-0.02em]",
          size === "xl" ? "text-5xl sm:text-7xl" : "text-2xl"
        )}
      >
        Taxi
      </span>
    </span>
  )
}
