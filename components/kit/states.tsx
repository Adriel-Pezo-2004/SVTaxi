import * as React from "react"
import { RotateCw, TriangleAlert, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Action } from "@/components/kit/action"

/** Superficie blanca estándar. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-panel border border-line bg-panel p-5 sm:p-7", className)}>{children}</div>
  )
}

export function Bone({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse rounded-[5px] bg-line", className)} />
}

export function LedgerSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-5 border-t border-line px-5 py-5 first:border-t-0 sm:px-6">
          <Bone className="h-12 w-10" />
          <div className="flex-1 space-y-3">
            <Bone className="h-2 w-full" />
            <Bone className="h-4 w-2/3" />
          </div>
          <Bone className="h-6 w-20" />
        </div>
      ))}
    </div>
  )
}

export function FormSkeleton({ label, fields }: { label: string; fields: number }) {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">{label}</span>
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="space-y-2">
          <Bone className="h-5 w-32" />
          <Bone className="h-[3.25rem] w-full" />
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon
  title: string
  body: string
  action: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-start gap-4 px-5 pb-7 pt-2 sm:px-6">
      <Icon aria-hidden className="size-8 text-earn" strokeWidth={1.75} />
      <div>
        <p className="text-xl font-bold leading-tight">{title}</p>
        <p className="mt-1.5 max-w-[44ch] text-pretty text-ink-soft">{body}</p>
      </div>
      {action}
    </div>
  )
}

export function ErrorState({
  title,
  body,
  onRetry,
  children,
}: {
  title: string
  body: string
  onRetry?: () => void
  children?: React.ReactNode
}) {
  return (
    <div role="alert" className="rounded-panel border-2 border-alert bg-panel p-5 sm:p-7">
      <TriangleAlert aria-hidden className="size-8 text-alert" strokeWidth={1.75} />
      <h2 className="mt-4 text-xl font-bold leading-tight">{title}</h2>
      <p className="mt-1.5 max-w-[52ch] text-pretty text-ink-soft">{body}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {onRetry ? (
          <Action onClick={onRetry}>
            <RotateCw aria-hidden className="size-5" />
            Reintentar
          </Action>
        ) : null}
        {children}
      </div>
    </div>
  )
}
