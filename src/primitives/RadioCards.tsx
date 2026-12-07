/**
 * RadioCards — pick one of a few options, each a card with room for a
 * description. Library-original (0.4.6), added for AM Campaigns (Flute) at the
 * product owner's request; the CMS does not use it yet.
 *
 * Reach for it over `SegmentedControl` when each option needs a sentence of
 * explanation, and over `Form.Radio` when the choice is the main thing on the
 * screen (a plan, a workflow, an account type).
 *
 * ARIA radiogroup with a roving tabindex: Tab enters on the checked card (or
 * the first enabled one), arrow keys move *and* select — the native radio
 * behaviour — Home/End jump, Space/Enter select. Disabled cards are skipped.
 */

'use client'

import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { useComponentSlots, useComponentTheme, withSlot, type RadioCardsSlot, type SlotClassNames } from '../theme.js'

export interface RadioCardOption<T extends string = string> {
  value: T
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  disabled?: boolean
}

export interface RadioCardsProps<T extends string = string> {
  options: RadioCardOption<T>[]
  /** Controlled. `undefined` = nothing chosen yet. */
  value: T | undefined
  onChange: (value: T) => void
  /** Cards per row from the `sm` breakpoint up; one column below it. Default 2. */
  columns?: 1 | 2 | 3 | 4
  'aria-label'?: string
  'aria-labelledby'?: string
  disabled?: boolean
  /** Appended to the root, last. */
  className?: string
  /** Per-instance slot classes, after the theme's. */
  classNames?: SlotClassNames<RadioCardsSlot>
}

const COLUMNS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
} as const

export function RadioCards<T extends string>(inProps: RadioCardsProps<T>) {
  const { props, className: themeClassName } = useComponentTheme('RadioCards', inProps as unknown as RadioCardsProps<string>)
  const {
    options,
    value,
    onChange,
    columns = 2,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    disabled,
    className,
    classNames,
  } = props as unknown as RadioCardsProps<T>
  const slots = useComponentSlots('RadioCards', classNames)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const enabled = options.map((o, i) => (!disabled && !o.disabled ? i : -1)).filter((i) => i >= 0)
  const checkedIdx = options.findIndex((o) => o.value === value)
  const tabStop = checkedIdx >= 0 && enabled.includes(checkedIdx) ? checkedIdx : (enabled[0] ?? -1)

  const select = (i: number) => {
    refs.current[i]?.focus()
    if (options[i].value !== value) onChange(options[i].value)
  }

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (enabled.length === 0) return
    const pos = enabled.indexOf(i)
    let next: number | undefined
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = enabled[(pos + 1) % enabled.length]
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = enabled[(pos - 1 + enabled.length) % enabled.length]
    else if (e.key === 'Home') next = enabled[0]
    else if (e.key === 'End') next = enabled[enabled.length - 1]
    if (next === undefined) return
    e.preventDefault()
    select(next)
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
      className={cn('grid gap-2', COLUMNS[columns], themeClassName, slots.root, className)}
    >
      {options.map((o, i) => {
        const checked = o.value === value
        const isDisabled = disabled || o.disabled
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={isDisabled}
            tabIndex={i === tabStop ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'flex w-full items-start gap-3 rounded-[var(--am-radius-card,var(--radius-card,12px))] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50',
              checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-accent/60',
              slots.card,
              checked && slots.cardActive,
            )}
          >
            {o.icon && (
              <span
                aria-hidden
                className={withSlot(cn('mt-0.5 shrink-0', checked ? 'text-accent-text' : 'text-ink-2'), slots.icon, checked && slots.iconActive)}
              >
                {o.icon}
              </span>
            )}
            <span className={withSlot('min-w-0 flex-1', slots.text)}>
              <span className={withSlot('text-ink block text-[13.5px] font-medium', slots.label)}>{o.label}</span>
              {o.description && (
                <span className={withSlot('text-ink-2 mt-0.5 block text-[12.5px] leading-relaxed', slots.description)}>
                  {o.description}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
