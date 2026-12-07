/**
 * Popover + MenuItem/MenuLabel/MenuSeparator — extracted verbatim from
 * AM Campaigns `ui/Menu.tsx`, renamed to `Popover` so it does not collide with
 * the CMS's `Menu` (which this library also ships).
 *
 * The two are genuinely different primitives, not two versions of one:
 * - `Menu` takes a flat `items[]` array, portals itself with `position: fixed`,
 *   and flips above the trigger. Right for a kebab overflow menu that must
 *   escape a scrollable ancestor.
 * - `Popover` is render-prop driven and absolutely positioned inside its
 *   parent. Right when the panel holds arbitrary content (labels, separators,
 *   nested controls) and the parent isn't clipping.
 *
 * Requires tier-2 tokens: `--radius-card` and `--shadow-raised`.
 *
 * The panel used to carry `animate-pop-in`; it is now animated in *and* out by
 * Motion. The class had to be dropped rather than kept alongside: the CMS never
 * defined that keyframe, and AM Campaigns declares it `animation-fill-mode:
 * both`, which outranks inline style and would pin the panel opaque for the
 * whole of the exit. See the header of `Overlay.tsx`.
 */

'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '../lib/cn.js'
import { pop } from '../motion/variants.js'
import { useVariants } from '../motion/components.js'
import { useComponentSlots, withSlot, type PopoverSlot, type SlotClassNames } from '../theme.js'

/** Lightweight popover — click to open, click-away or Escape to close. */
export function Popover({
  trigger,
  children,
  align = 'left',
  width = 'w-56',
  className,
  classNames,
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode
  children: (close: () => void) => ReactNode
  align?: 'left' | 'right'
  width?: string
  className?: string
  /** Per-instance slot classes. Only `panel` is read here; the menu parts take their own. */
  classNames?: SlotClassNames<PopoverSlot>
}) {
  const [open, setOpen] = useState(false)
  const slots = useComponentSlots('Popover', classNames)
  const panelVariants = useVariants(pop)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            className={cn(
              'bg-surface border-hairline absolute z-40 mt-2 overflow-hidden rounded-card border p-1.5 shadow-raised',
              align === 'right' ? 'right-0' : 'left-0',
              width,
              slots.panel,
            )}
            variants={panelVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            style={{ transformOrigin: align === 'right' ? 'top right' : 'top left' }}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function MenuItem({
  children,
  onClick,
  icon,
  danger,
  active,
  classNames,
}: {
  children: ReactNode
  onClick?: () => void
  icon?: ReactNode
  danger?: boolean
  active?: boolean
  /** Per-instance slot classes — `item` and `itemActive` are read. */
  classNames?: SlotClassNames<PopoverSlot>
}) {
  const slots = useComponentSlots('Popover', classNames)
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-[var(--am-radius-control,8px)] px-2.5 py-[7px] text-left text-[13px] transition-colors',
        danger ? 'text-accent-text hover:bg-accent-soft' : 'text-ink-2 hover:bg-input hover:text-ink',
        active && 'bg-input text-ink font-medium',
        slots.item,
        active && slots.itemActive,
      )}
    >
      {icon && <span className="shrink-0 opacity-70">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </button>
  )
}

export function MenuLabel({
  children,
  classNames,
}: {
  children: ReactNode
  /** Per-instance slot classes — `label` is read. */
  classNames?: SlotClassNames<PopoverSlot>
}) {
  const slots = useComponentSlots('Popover', classNames)
  return (
    <div className={withSlot('text-ink-3 px-2.5 pt-2 pb-1 text-[10.5px] font-semibold tracking-[0.06em] uppercase', slots.label)}>
      {children}
    </div>
  )
}

export function MenuSeparator({
  classNames,
}: {
  /** Per-instance slot classes — `separator` is read. */
  classNames?: SlotClassNames<PopoverSlot>
} = {}) {
  const slots = useComponentSlots('Popover', classNames)
  return <div className={withSlot('bg-hairline my-1.5 h-px', slots.separator)} />
}
