'use client'

import { useRef, type KeyboardEvent } from 'react'

/**
 * Roving tabindex with selection following focus — the keyboard model of a
 * tablist with automatic activation, and of a radio group.
 *
 * One item is in the Tab order: the selected one, or the first enabled one
 * when nothing selectable is selected. Left/Right (and Up/Down, for vertical
 * habits) move to the previous/next enabled item, wrapping at the ends;
 * Home/End jump. Moving focus selects.
 *
 * When `enabled` is false it returns `undefined` tabIndexes and a no-op key
 * handler, so a component that has not opted in renders exactly as before.
 */
export function useRovingSelection<T extends string>(
  items: { id: T; disabled?: boolean }[],
  value: T | undefined,
  onChange: (id: T) => void,
  enabled: boolean,
) {
  const refs = useRef<(HTMLElement | null)[]>([])
  const usable = items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0)
  const selected = items.findIndex((it) => it.id === value)
  const stop = selected >= 0 && usable.includes(selected) ? selected : (usable[0] ?? -1)

  const tabIndex = (i: number): number | undefined => (enabled ? (i === stop ? 0 : -1) : undefined)

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    if (!enabled || usable.length === 0) return
    const pos = usable.indexOf(i)
    let next: number | undefined
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = usable[(pos + 1) % usable.length]
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = usable[(pos - 1 + usable.length) % usable.length]
    else if (e.key === 'Home') next = usable[0]
    else if (e.key === 'End') next = usable[usable.length - 1]
    if (next === undefined) return
    e.preventDefault()
    refs.current[next]?.focus()
    if (items[next].id !== value) onChange(items[next].id)
  }

  const ref = (i: number) => (el: HTMLElement | null) => {
    refs.current[i] = el
  }

  return { tabIndex, onKeyDown, ref }
}
