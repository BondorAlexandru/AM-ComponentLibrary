/**
 * Form.Range — a slider. Library-original (0.4.6), added for AM Campaigns
 * (Flute) at the product owner's request; the CMS does not use it yet.
 *
 * The control is a real `<input type="range">`, so keyboard (arrows, Page
 * Up/Down, Home/End), touch, forms and assistive tech all come from the
 * browser. Only the *look* is ours: the native track is transparent and the
 * native thumb is invisible but keeps its size, so pointer hits land where the
 * drawn thumb is. The track, fill and thumb are ordinary elements underneath,
 * positioned from two custom properties set inline on the control row:
 *
 *   --am-range-frac  0…1, the value's position
 *   --am-range-pct   the same as a percentage
 *
 * A runtime percentage has to be an inline custom property — Tailwind cannot
 * emit a class for it (§C.3) — and the classes that read it are literals.
 *
 * Nothing animates: the fill and thumb follow the value directly, which is the
 * only honest behaviour for a control under the pointer, and leaves nothing for
 * reduced motion to turn off.
 */

'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { useComponentSlots, useComponentTheme, withSlot, type RangeSlot, type SlotClassNames } from '../theme.js'

export interface RangeProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Visible label above the track; also names the input. */
  label?: ReactNode
  /** Show the formatted value at the end of the label row. Default true when there is a label. */
  showValue?: boolean
  /** Formats the visible value and `aria-valuetext`, e.g. `(v) => \`${v}%\``. */
  formatValue?: (value: number) => string
  disabled?: boolean
  id?: string
  name?: string
  /** Names the control when there is no visible label. */
  'aria-label'?: string
  /** Appended to the root, last. */
  className?: string
  /** Per-instance slot classes, after the theme's. */
  classNames?: SlotClassNames<RangeSlot>
}

export function Range(inProps: RangeProps) {
  const { props, className: themeClassName } = useComponentTheme('Range', inProps)
  const {
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    label,
    showValue,
    formatValue,
    disabled,
    id,
    name,
    'aria-label': ariaLabel,
    className,
    classNames,
  } = props
  const slots = useComponentSlots('Range', classNames)
  const autoId = useId()
  const inputId = id ?? autoId
  const span = max - min
  const frac = span <= 0 ? 0 : Math.min(1, Math.max(0, (value - min) / span))
  const text = formatValue ? formatValue(value) : String(value)
  const withValue = showValue ?? label != null

  return (
    <div className={cn('min-w-0', disabled && 'opacity-50', themeClassName, slots.root, className)}>
      {(label != null || withValue) && (
        <div className={withSlot('mb-1.5 flex items-baseline justify-between gap-3', slots.labelRow)}>
          {label != null && (
            <label htmlFor={inputId} className={withSlot('text-ink-2 truncate text-[12px]', slots.label)}>
              {label}
            </label>
          )}
          {withValue && (
            // The input announces its own value; this copy is for the eye.
            <span aria-hidden className={withSlot('text-ink shrink-0 text-[12px] font-medium tabular-nums', slots.value)}>
              {text}
            </span>
          )}
        </div>
      )}
      <div
        className="relative flex h-5 items-center"
        style={{ '--am-range-frac': frac, '--am-range-pct': `${frac * 100}%` } as CSSProperties}
      >
        <div aria-hidden className={withSlot('bg-input absolute inset-x-0 h-1.5 overflow-hidden rounded-full', slots.track)}>
          <div
            className={withSlot(
              'bg-accent h-full w-[calc(var(--am-range-frac)*(100%-16px)+8px)] rounded-full',
              slots.fill,
            )}
          />
        </div>
        <input
          id={inputId}
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-label={label == null ? ariaLabel : undefined}
          aria-valuetext={formatValue ? text : undefined}
          onChange={(e) => onChange(Number(e.target.value))}
          className="peer relative z-10 m-0 h-5 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:opacity-0 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:opacity-0"
        />
        <span
          aria-hidden
          className={withSlot(
            'bg-surface border-accent pointer-events-none absolute left-[calc(var(--am-range-frac)*(100%-16px))] h-4 w-4 rounded-full border-2 shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-canvas',
            slots.thumb,
          )}
        />
      </div>
    </div>
  )
}
