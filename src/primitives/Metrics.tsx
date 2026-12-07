/**
 * Data-display primitives — the "what is this number doing" family.
 *
 * `Delta`, `KpiCard`, `BarList`, `ScoreGauge`, `SectionCard` and `EmptyHint` are
 * extracted from the CMS's `components/dashboard/primitives.tsx`. `Stat` and the
 * two bars come from AM Campaigns, which had written the same tile four times
 * (`PerformancePanel`'s Metric, `CreatorDrawer`'s Stat, and two `Kpi`s) and the
 * same fill bar twice.
 */

'use client'

import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Card } from './Card.js'
import { cn } from '../lib/cn.js'
import { formatNumber } from '../lib/format.js'
import { ArrowDownRight, ArrowUpRight, Minus } from '../icons/index.js'
import { DURATION, EASE, STAGGER, tween } from '../motion/tokens.js'
import { AnimatedNumber, useMotionEnabled } from '../motion/components.js'
import {
  useComponentSlots,
  withSlot,
  type DeltaSlot,
  type ProgressBarSlot,
  type SegmentedBarSlot,
  type SlotClassNames,
  type StatSlot,
} from '../theme.js'

/**
 * Count a figure up only when it is a whole number.
 *
 * `AnimatedNumber` interpolates and rounds, so a fraction would land on a
 * different string than the one the caller passed — 12.5 arriving as "13".
 * A figure that changes when you animate it is worse than one that does not
 * animate at all, so anything else is rendered exactly as given.
 */
function Figure({ value }: { value: ReactNode }) {
  if (typeof value !== 'number' || !Number.isInteger(value)) return <>{value}</>
  // `AnimatedNumber` calls `useInView` unconditionally, and Motion's `inView`
  // constructs an `IntersectionObserver` with no feature check. `Reveal` is a
  // motion primitive and may fairly demand one; a metric tile is not, and an
  // app should not have to stub a browser API to render a number.
  if (typeof IntersectionObserver === 'undefined') return <>{value}</>
  return (
    <AnimatedNumber
      value={value}
      // `String` rather than the default `toLocaleString`: the CMS never
      // grouped these, and separators here would be a design change nobody
      // asked for.
      format={(v) => String(Math.round(v))}
      // Not on view. A KPI tile has to reach its real value even where nothing
      // ever reports visibility — a stubbed observer under test, a headless
      // render — and "counted up early, off screen" is a far cheaper failure
      // than "shows zero forever".
      countOnView={false}
    />
  )
}

/** A row in a `BarList` — the shape the CMS's analytics layer already returns. */
export interface CountRow {
  label: string
  count: number
}

export function Delta({
  value,
  classNames,
}: {
  value: number
  /** Per-instance slot classes, after the theme's. */
  classNames?: SlotClassNames<DeltaSlot>
}) {
  const up = value > 0
  const flat = value === 0
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight
  const color = flat ? "text-ink-3" : up ? "text-ok" : "text-danger-accent"
  const slots = useComponentSlots('Delta', classNames)
  return (
    <span className={withSlot(`inline-flex items-center gap-0.5 text-xs font-medium ${color}`, slots.root)}>
      <Icon className={withSlot("w-3.5 h-3.5", slots.icon)} />
      {Math.abs(value)}%
    </span>
  )
}

export function KpiCard({
  label,
  value,
  delta,
  hint,
}: {
  label: string
  value: string | number
  delta?: number
  hint?: string
}) {
  return (
    <Card padding="none" className="flex flex-col gap-2 pt-4 pb-[15px] px-[18px]">
      <span className="font-display text-[12px] tracking-[1.4px] uppercase text-ink-3">{label}</span>
      <div className="flex items-end gap-2">
        <span className="font-display text-[27px] leading-none text-ink"><Figure value={value} /></span>
        {delta !== undefined && <span className="mb-0.5"><Delta value={delta} /></span>}
        {hint && <span className="mb-0.5 text-xs text-ink-2 leading-none">{hint}</span>}
      </div>
    </Card>
  )
}

/**
 * The bare metric tile: label, value, optional hint. No card of its own, because
 * these almost always sit in a grid *inside* one — which is exactly why AM
 * Campaigns ended up with four copies rather than reaching for `KpiCard`.
 *
 * Values are `tabular-nums` so a column of them does not shimmy as it updates.
 */
export function Stat({
  label,
  value,
  hint,
  delta,
  size = 'md',
  className,
  classNames,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  delta?: number
  /** sm 15px · md 17px · lg 22px · xl 28px. Match it to how much room the tile has —
   *  xl is the headline figure of a dashboard KPI tile. */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  /** Per-instance slot classes, after the theme's slots and before `className`. */
  classNames?: SlotClassNames<StatSlot>
}) {
  const valueSize = {
    sm: 'text-[15px] tracking-[-0.01em]',
    md: 'text-[17px] tracking-[-0.02em]',
    lg: 'text-[22px] tracking-[-0.02em]',
    xl: 'text-[28px] tracking-[-0.03em]',
  }[size]
  const slots = useComponentSlots('Stat', classNames)
  return (
    <div className={cn('min-w-0', slots.root, className)}>
      <p className={withSlot('text-ink-3 truncate text-[11px]', slots.label)}>{label}</p>
      <p className={cn('text-ink mt-0.5 leading-none font-bold tabular-nums', valueSize, slots.value)}>
        <Figure value={value} />
      </p>
      {(hint || delta !== undefined) && (
        <div className={withSlot('mt-1 flex items-center gap-1.5', slots.meta)}>
          {delta !== undefined && <Delta value={delta} />}
          {hint && <span className={withSlot('text-ink-3 text-[10.5px]', slots.hint)}>{hint}</span>}
        </div>
      )}
    </div>
  )
}

/** Horizontal "bar list" — a labelled ranking with proportional fill bars. */
export function BarList({
  title,
  rows,
  emptyText = "No data yet",
  formatLabel,
  hrefBase,
}: {
  title: string
  rows: CountRow[]
  emptyText?: string
  formatLabel?: (label: string) => string
  hrefBase?: (label: string) => string | undefined
}) {
  const max = rows.reduce((m, r) => Math.max(m, r.count), 0) || 1
  const enabled = useMotionEnabled()
  return (
    <Card padding="md">
      <h3 className="font-display text-[12px] tracking-[1.4px] uppercase text-ink-3 mb-4">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-ink-3 py-4 text-center">{emptyText}</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.map((r, i) => {
            const label = formatLabel ? formatLabel(r.label) : r.label
            const href = hrefBase?.(r.label)
            const content = (
              <div className="relative flex items-center justify-between px-2 py-1.5 rounded-lg overflow-hidden group">
                {/* The fill grows on `scaleX`, not on `width`: the width has to
                    stay the settled percentage in the style attribute, because
                    that inline value is what a caller (and the frozen test)
                    reads to know how big the bar actually is. */}
                <motion.div
                  className="absolute inset-y-0 left-0 bg-accent-soft group-hover:opacity-80 transition-opacity rounded-lg origin-left"
                  style={{ width: `${(r.count / max) * 100}%` }}
                  initial={enabled ? { scaleX: 0 } : false}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: DURATION.slow, ease: EASE, delay: i * STAGGER }}
                  aria-hidden
                />
                <span className="relative truncate text-sm text-ink-2 pr-2" title={label}>
                  {label}
                </span>
                <span className="relative text-sm font-medium text-ink tabular-nums">
                  {formatNumber(r.count)}
                </span>
              </div>
            )
            return (
              <li key={`${r.label}-${i}`}>
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer" className="block">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

/**
 * Circular 0-100 score gauge (the CMS's SEO health score).
 *
 * The CMS original painted the arc with inline `var(--sb-ok)` etc. Those are the
 * CMS's own variable names and would resolve to nothing in AM Campaigns, so the
 * arc uses `stroke-*` utilities instead — same resolved colour, and §C.2-clean.
 */
export function ScoreGauge({
  score,
  label,
  size = 110,
}: {
  score: number | null
  label?: string
  size?: number
}) {
  const v = score ?? 0
  const stroke = 9
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - v / 100)
  const arc =
    score === null ? 'stroke-ink-3' : v >= 90 ? 'stroke-ok' : v >= 50 ? 'stroke-warn' : 'stroke-danger-accent'
  const enabled = useMotionEnabled()
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label={label ?? `Score ${score ?? 'unavailable'}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" className="stroke-input" strokeWidth={stroke} />
          {/* The arc is drawn by hiding all of it and then revealing `v`% of
              the dash — so the score sweeps round from zero rather than
              appearing already finished. `slower` because this is the one
              figure on an SEO page anyone actually waits to read. */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            className={arc}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            initial={enabled ? { strokeDashoffset: circumference } : false}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: DURATION.slower, ease: EASE }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-[30px] leading-none text-ink">
            {score === null ? '—' : <Figure value={Math.round(v)} />}
          </span>
        </div>
      </div>
      {label && <span className="text-sm text-ink-2 mt-1">{label}</span>}
    </div>
  )
}

export function SectionCard({
  title,
  action,
  variant = "eyebrow",
  children,
}: {
  title: string
  action?: ReactNode
  variant?: "eyebrow" | "heading"
  children: ReactNode
}) {
  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <h3
          className={
            variant === "heading"
              ? "font-display text-sm font-semibold tracking-tight text-ink"
              : "font-display text-[12px] tracking-[1.4px] uppercase text-ink-3"
          }
        >
          {title}
        </h3>
        {action}
      </div>
      {children}
    </Card>
  )
}

export function EmptyHint({ children, className }: { children: ReactNode; className?: string }) {
  return (
    // `className` is merged last, so a cramped container (a dropdown, a drawer
    // list) can take the padding down without forking the panel.
    <div className={cn('text-center py-12 px-4 border border-dashed border-hairline rounded-2xl bg-input', className)}>
      <p className="text-sm text-ink-2 max-w-md mx-auto">{children}</p>
    </div>
  )
}

const BAR_HEIGHT = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' } as const

/**
 * A single proportional fill. Both apps had written this by hand five times
 * between them — a rounded track with an inline `style={{ width: 'NN%' }}`.
 *
 * The width has to stay an inline style: Tailwind cannot emit a class for a
 * runtime percentage (see §C.3), so `w-[${pct}%]` would silently produce nothing.
 */
export function ProgressBar({
  value,
  max = 100,
  tone = 'accent',
  size = 'md',
  label,
  showValue = false,
  className,
  classNames,
}: {
  value: number
  max?: number
  tone?: 'accent' | 'ok' | 'warn' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  /** Caption above the bar. Renders a label row with the value on the right. */
  label?: ReactNode
  showValue?: boolean
  className?: string
  /** Per-instance slot classes, after the theme's slots and before `className`. */
  classNames?: SlotClassNames<ProgressBarSlot>
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100))
  const fill = { accent: 'bg-accent', ok: 'bg-ok', warn: 'bg-warn', danger: 'bg-danger-accent' }[tone]
  const enabled = useMotionEnabled()
  const slots = useComponentSlots('ProgressBar', classNames)
  return (
    <div className={cn('min-w-0', slots.root, className)}>
      {(label || showValue) && (
        <div className={withSlot('mb-1.5 flex items-baseline justify-between gap-3', slots.labelRow)}>
          {label && <span className={withSlot('text-ink-2 truncate text-[12px]', slots.label)}>{label}</span>}
          {showValue && <span className={withSlot('text-ink-3 shrink-0 text-[11.5px] tabular-nums', slots.value)}>{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn('bg-input w-full overflow-hidden rounded-pill', BAR_HEIGHT[size], slots.track)}
      >
        {/* Width rather than `scaleX` here, unlike `BarList`: nothing reads this
            element's inline width, and a scaled fill would squash its own pill
            radius on the way out. */}
        <motion.div
          className={cn('h-full rounded-pill', fill, slots.fill)}
          initial={enabled ? { width: 0 } : false}
          animate={{ width: `${pct}%` }}
          transition={tween('slow')}
        />
      </div>
    </div>
  )
}

export interface BarSegment {
  key: string
  value: number
  /** Utility classes for this segment's fill, e.g. `bg-ok`. */
  className?: string
  label?: string
  onClick?: () => void
  /** Dim the segment — for a filter that excludes it. */
  muted?: boolean
}

/**
 * A stacked composition bar: one track, many proportional segments. Campaigns
 * uses it for "how is this campaign distributed across stages", where each
 * segment is also a filter toggle.
 *
 * Segments carry their own colour class rather than a variant, for the same
 * reason `Pill` does — a domain set has more states than a union should hold.
 */
export function SegmentedBar({
  segments,
  size = 'md',
  className,
  classNames,
}: {
  segments: BarSegment[]
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** Per-instance slot classes, after the theme's slots and before `className`. */
  classNames?: SlotClassNames<SegmentedBarSlot>
}) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0)
  const slots = useComponentSlots('SegmentedBar', classNames)
  return (
    <div className={cn('bg-input flex w-full gap-0.5 overflow-hidden rounded-pill', BAR_HEIGHT[size], slots.track, className)}>
      {total === 0
        ? null
        : segments.map((s) =>
            s.value <= 0 ? null : (
              <button
                key={s.key}
                type="button"
                title={s.label}
                aria-label={s.label}
                disabled={!s.onClick}
                onClick={s.onClick}
                style={{ width: `${(s.value / total) * 100}%` }}
                className={cn(
                  'rounded-pill transition-opacity',
                  s.onClick && 'hover:opacity-70',
                  !s.onClick && 'cursor-default',
                  s.muted && 'opacity-25',
                  // Default fill → theme slot → the segment's own class.
                  s.className == null ? 'bg-accent' : undefined,
                  slots.segment,
                  s.className,
                )}
              />
            ),
          )}
    </div>
  )
}
