/**
 * Two ways to switch between sibling views, and they are not interchangeable.
 *
 * `Tabs` is the underline row the CMS uses for page-level sections — it had
 * been written out by hand in four places (`app/page.tsx`,
 * `ProjectDashboardClient`, `ChatbotAdminClient`, `ComponentWorkbench`) with
 * small drifts between them. The a11y-complete version won.
 *
 * `SegmentedControl` is the pill group AM Campaigns uses inside a panel, where
 * an underline would compete with the panel's own borders.
 *
 * Rule of thumb: underline for navigating a page, pills for filtering a panel.
 */

'use client'

import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '../lib/cn.js'
import { SPRING } from '../motion/tokens.js'
import { useMotionEnabled } from '../motion/components.js'
import { useRovingSelection } from '../lib/useRovingSelection.js'
import { useComponentSlots, useComponentTheme, withSlot, type SegmentedControlSlot, type SlotClassNames, type TabsSlot } from '../theme.js'

export interface TabItem<T extends string = string> {
  id: T
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
  /** A count or dot rendered after the label. */
  badge?: ReactNode
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
  size = 'md',
  classNames,
  roving: rovingProp,
}: {
  items: TabItem<T>[]
  value: T
  onChange: (id: T) => void
  'aria-label'?: string
  className?: string
  size?: 'sm' | 'md'
  /** Per-instance slot classes, after the theme's slots and before `className`. */
  classNames?: SlotClassNames<TabsSlot>
  /**
   * Keyboard model (0.4.7). true: one tab stop (the selected item); Left/Right,
   * Up/Down, Home/End move between items, wrap at the ends, skip disabled ones,
   * and select as they move. false (the default, and the CMS's behaviour): every
   * item is its own tab stop and the arrow keys do nothing. Settable app-wide
   * with `theme.components.Tabs.defaultProps.roving`.
   */
  roving?: boolean
}) {
  // Two tab bars on one page must not share an indicator, or clicking in one
  // slides the other's underline across the screen to meet it.
  const layoutId = `am-tabs-${useId()}`
  const animate = useMotionEnabled()
  const slots = useComponentSlots('Tabs', classNames)
  const { props: rov } = useComponentTheme('Tabs', { roving: rovingProp })
  const keys = useRovingSelection(items, value, onChange, rov.roving ?? false)
  return (
    <div className={cn('border-hairline border-b', slots.root, className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={withSlot(
          '-mb-px flex min-w-0 items-center gap-4 overflow-x-auto [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden',
          slots.list,
        )}
      >
        {items.map((t, i) => (
          <button
            key={t.id}
            ref={keys.ref(i)}
            role="tab"
            type="button"
            aria-selected={value === t.id}
            tabIndex={keys.tabIndex(i)}
            onKeyDown={(e) => keys.onKeyDown(e, i)}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
            className={cn(
              // `before` widens the hit area past the visible text without
              // adding padding that would break the underline alignment.
              "focus-visible:ring-accent focus-visible:ring-offset-canvas relative inline-flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none before:absolute before:inset-y-0 before:-inset-x-2 before:content-[''] disabled:cursor-not-allowed disabled:opacity-40",
              size === 'sm' ? 'py-2 text-[13px] font-medium' : 'py-3 text-sm font-medium',
              // The underline is drawn by the shared indicator below, but every
              // tab keeps `border-b-2 border-transparent` so the row's height
              // does not change by two pixels as the selection moves.
              value === t.id
                ? cn('text-accent-text', animate ? 'border-transparent' : 'border-accent')
                : 'text-ink-3 hover:text-ink border-transparent',
              slots.tab,
              value === t.id && slots.tabActive,
            )}
          >
            {t.icon}
            {t.label}
            {t.badge}
            {animate && value === t.id && (
              <motion.span
                aria-hidden
                layoutId={layoutId}
                // -bottom-0.5 because an absolute child is positioned against
                // the padding box; 0 would float two pixels above the border.
                className={withSlot('bg-accent absolute inset-x-0 -bottom-0.5 h-0.5', slots.indicator)}
                transition={SPRING.snappy}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
  size = 'md',
  variant = 'pill',
  classNames,
  roving: rovingProp,
}: {
  items: TabItem<T>[]
  value: T
  onChange: (id: T) => void
  'aria-label'?: string
  className?: string
  size?: 'sm' | 'md'
  /**
   * `pill` is the AM Campaigns treatment (ink pill on an open row). `boxed` is
   * the CMS's: a bordered `bg-input` tray with an `accent-soft` tile for the
   * active segment — the range picker, the heat-map filters, the theme toggle.
   */
  variant?: 'pill' | 'boxed'
  /** Per-instance slot classes, after the theme's slots and before `className`. */
  classNames?: SlotClassNames<SegmentedControlSlot>
  /**
   * Keyboard model (0.4.7). true: one tab stop (the selected item); Left/Right,
   * Up/Down, Home/End move between items, wrap at the ends, skip disabled ones,
   * and select as they move. false (the default, and the CMS's behaviour): every
   * item is its own tab stop and the arrow keys do nothing. Settable app-wide
   * with `theme.components.SegmentedControl.defaultProps.roving`.
   */
  roving?: boolean
}) {
  const layoutId = `am-segmented-${useId()}`
  const animate = useMotionEnabled()
  const boxed = variant === 'boxed'
  const slots = useComponentSlots('SegmentedControl', classNames)
  const { props: rov } = useComponentTheme('SegmentedControl', { roving: rovingProp })
  const keys = useRovingSelection(items, value, onChange, rov.roving ?? false)
  // The unprefixed slot applies in both modes, then the mode's own on top.
  const s = boxed
    ? { root: slots.boxedRoot, option: slots.boxedOption, optionActive: slots.boxedOptionActive, indicator: slots.boxedIndicator }
    : { root: slots.pillRoot, option: slots.pillOption, optionActive: slots.pillOptionActive, indicator: slots.pillIndicator }
  return (
    <nav
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        boxed
          ? cn(
              'inline-flex min-w-0 items-center rounded-[8px] border border-hairline bg-input',
              size === 'sm' ? 'h-8 gap-0.5 px-0.5' : 'gap-[2px] p-[4px]',
            )
          : 'flex min-w-0 flex-wrap items-center gap-1',
        slots.root,
        s.root,
        className,
      )}
    >
      {items.map((t, i) => (
        <button
          key={t.id}
          ref={keys.ref(i)}
          role="tab"
          type="button"
          aria-selected={value === t.id}
          tabIndex={keys.tabIndex(i)}
          onKeyDown={(e) => keys.onKeyDown(e, i)}
          disabled={t.disabled}
          onClick={() => onChange(t.id)}
          className={cn(
            'relative isolate inline-flex items-center gap-1.5 font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40',
            boxed
              ? cn(
                  size === 'sm' ? 'h-7 rounded-md px-2.5 text-xs' : 'rounded-[6px] px-[12px] py-[6px] text-[13px]',
                  value === t.id
                    ? cn('text-accent-text', !animate && 'bg-accent-soft')
                    : 'font-normal text-ink-2 hover:text-ink',
                )
              : cn(
                  'rounded-pill',
                  size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3 py-1.5 text-[12.5px]',
                  value === t.id
                    ? cn('text-canvas', !animate && 'bg-ink')
                    : 'text-ink-2 hover:bg-input hover:text-ink',
                ),
            slots.option,
            s.option,
            value === t.id && slots.optionActive,
            value === t.id && s.optionActive,
          )}
        >
          {t.icon}
          {t.label}
          {t.badge}
          {animate && value === t.id && (
            <motion.span
              aria-hidden
              layoutId={layoutId}
              // `isolate` on the button makes it the stacking context, so the
              // negative z-index paints the pill above the button's own
              // background but still behind the label — no wrapper element,
              // and therefore no change to what the caller's children sit in.
              className={cn(
                'absolute inset-0 -z-10',
                boxed ? cn('bg-accent-soft', size === 'sm' ? 'rounded-md' : 'rounded-[6px]') : 'bg-ink rounded-pill',
                slots.indicator,
                s.indicator,
              )}
              transition={SPRING.snappy}
            />
          )}
        </button>
      ))}
    </nav>
  )
}
