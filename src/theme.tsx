'use client'

import * as React from 'react'
import { cn, type ClassValue } from './lib/cn.js'

/**
 * App-level configuration for the whole library.
 *
 * Three layers of customisation, weakest to strongest:
 *
 *   1. **Tokens** — CSS custom properties. Colour roles (`--sb-accent` and
 *      friends, mapped in your `@theme`) and the geometry scale
 *      (`--am-radius-control`, `--am-h-control-md`, …). Change the shape and
 *      palette of everything from your stylesheet, touching no component.
 *   2. **Theme** — this object. Per-component default props and extra classes,
 *      applied to every instance. The equivalent of MUI's `defaultProps` +
 *      `styleOverrides`.
 *   3. **Call site** — props and `className`. Always wins, because `cn` runs
 *      `tailwind-merge` and the caller's classes go last.
 *
 * Compound components (Modal, Drawer, Tabs, SegmentedControl, Popover,
 * Dropdown) also take **slots** in the theme: extra classes for a named inner
 * element — the modal's header, the active tab, the dropdown's panel — which a
 * `className` on the root cannot reach. Per element the order is the same:
 *
 *   component default classes → theme slot → call site `className`/props
 *
 * A slot the theme leaves undefined changes nothing: the element renders the
 * exact class string it rendered before slots existed (see `withSlot`).
 *
 * Anything those three cannot express is a gap in the library, not a reason to
 * fork — the variant functions (`buttonVariants` and friends) are exported so
 * you can compose your own component on top of ours.
 */

export interface ComponentConfig<P, S extends string = string> {
  /** Applied when the call site leaves the prop undefined. */
  defaultProps?: Partial<P>
  /**
   * Merged into every instance, after the variant classes and before the call
   * site's `className` — so the call site can still override it.
   */
  className?: ClassValue
  /**
   * Extra classes for a named inner element of a compound component, merged
   * after that element's default classes and before anything the call site
   * passes for it. Unknown names are ignored. See each component's `…Slot`
   * type for the names it reads.
   */
  slots?: Partial<Record<S, ClassValue>>
}

/** Inner elements of `Modal` a theme can restyle. `close` is the header × IconButton. */
export type ModalSlot = 'scrim' | 'panel' | 'header' | 'title' | 'description' | 'body' | 'footer' | 'close'
/** Inner elements of `Drawer` a theme can restyle. */
export type DrawerSlot = 'scrim' | 'panel'
/**
 * Inner elements of `Tabs`. `root` is the outer hairline row, `list` the
 * tablist inside it, `tabActive` is added to the selected tab on top of `tab`,
 * and `indicator` is the sliding underline.
 */
export type TabsSlot = 'root' | 'list' | 'tab' | 'tabActive' | 'indicator'
/**
 * Inner elements of `SegmentedControl`. The unprefixed four apply in both
 * modes; the `pill…`/`boxed…` ones apply only in that mode, after the
 * unprefixed one. `indicator` is the moving active tile.
 */
export type SegmentedControlSlot =
  | 'root' | 'option' | 'optionActive' | 'indicator'
  | 'pillRoot' | 'pillOption' | 'pillOptionActive' | 'pillIndicator'
  | 'boxedRoot' | 'boxedOption' | 'boxedOptionActive' | 'boxedIndicator'
/**
 * Inner elements of `Popover` and the `MenuItem`/`MenuLabel`/`MenuSeparator`
 * parts that sit in it. `itemActive` is added to an `active` MenuItem.
 */
export type PopoverSlot = 'panel' | 'item' | 'itemActive' | 'label' | 'separator'
/**
 * Inner elements of `Dropdown`. `trigger` merges under the default field look
 * (a call-site `className` still replaces that look outright); `optionActive`
 * is the selected option, `optionHighlighted` the keyboard/hover one.
 */
export type DropdownSlot = 'trigger' | 'panel' | 'option' | 'optionActive' | 'optionHighlighted'
/**
 * Inner elements of `EmptyState`. `root` is the outer element in every case;
 * `chrome` is added only while the surface card is drawn (`chrome` true).
 * `icon` is the sized wrapper around the icon — the markup is the same at every
 * size, so one slot covers sm/md/lg (its classes merge over the size's w/h).
 */
export type EmptyStateSlot = 'root' | 'chrome' | 'icon' | 'title' | 'description' | 'action'
/** Inner elements of `ProgressBar`. `label`/`value` are the caption row's two halves. */
export type ProgressBarSlot = 'root' | 'labelRow' | 'label' | 'value' | 'track' | 'fill'
/** Inner elements of `Stat`. `meta` is the row holding the delta and the hint. */
export type StatSlot = 'root' | 'label' | 'value' | 'meta' | 'hint'
/** Inner elements of `Delta`. */
export type DeltaSlot = 'root' | 'icon'
/**
 * Inner elements of `SegmentedBar`. `segment` sits after the default fill and
 * before a segment's own `className`, which still wins.
 */
export type SegmentedBarSlot = 'track' | 'segment'
/** `Button`/`IconButton`: `pressed` is added (after the default pressed look) while `pressed` is true. */
export type ButtonSlot = 'pressed'
/** Inner elements of `Form.Range`. `thumb` is a real element drawn over the native (invisible) thumb. */
export type RangeSlot = 'root' | 'labelRow' | 'label' | 'value' | 'track' | 'fill' | 'thumb'
/** Inner elements of `Avatar`. */
export type AvatarSlot = 'root' | 'image' | 'initials'
/** Inner elements of `Form.TagInput`. `listbox`/`option`/`optionActive` are the suggestions panel. */
export type TagInputSlot = 'root' | 'tag' | 'tagRemove' | 'input' | 'listbox' | 'option' | 'optionActive'
/**
 * Inner elements of `RadioCards`. `cardActive`/`iconActive` are added on top of
 * `card`/`icon` for the checked one; `text` is the label + description column.
 */
export type RadioCardsSlot = 'root' | 'card' | 'cardActive' | 'icon' | 'iconActive' | 'text' | 'label' | 'description'

/**
 * Type-only imports: erased at build time, so there is no runtime cycle even
 * though each primitive imports `useComponentTheme` from here.
 */
import type { ButtonProps, IconButtonProps } from './primitives/Button.js'
import type { ModalProps } from './primitives/Overlay.js'
import type { EmptyStateProps } from './primitives/EmptyState.js'
import type { RangeProps } from './primitives/Range.js'
import type { AvatarProps } from './primitives/Avatar.js'
import type { TagInputProps } from './primitives/TagInput.js'
import type { RadioCardsProps } from './primitives/RadioCards.js'

/**
 * App-level motion preferences.
 *
 * Deliberately one flag rather than a duration scale or an easing override.
 * Reduced motion is *not* handled here — mount Motion's own
 * `<MotionConfig reducedMotion="user">` and it drops transforms while keeping
 * opacity, per-animation, which is better than anything a boolean can do.
 *
 * `enabled: false` is the escape hatch for the case Motion cannot cover: a
 * test runner or a screenshot harness that needs the final frame on frame one.
 */
export interface MotionPreferences {
  /** Set false to render every library animation at its end state, instantly. */
  enabled?: boolean
}

export interface AmUiTheme {
  components?: {
    Button?: ComponentConfig<ButtonProps, ButtonSlot>
    IconButton?: ComponentConfig<IconButtonProps, ButtonSlot>
    Range?: ComponentConfig<RangeProps, RangeSlot>
    Avatar?: ComponentConfig<AvatarProps, AvatarSlot>
    TagInput?: ComponentConfig<TagInputProps, TagInputSlot>
    RadioCards?: ComponentConfig<RadioCardsProps<string>, RadioCardsSlot>
    Badge?: ComponentConfig<Record<string, unknown>>
    Pill?: ComponentConfig<Record<string, unknown>>
    Card?: ComponentConfig<Record<string, unknown>>
    EmptyState?: ComponentConfig<EmptyStateProps, EmptyStateSlot>
    Stat?: ComponentConfig<Record<string, unknown>, StatSlot>
    ProgressBar?: ComponentConfig<Record<string, unknown>, ProgressBarSlot>
    SegmentedBar?: ComponentConfig<Record<string, unknown>, SegmentedBarSlot>
    Delta?: ComponentConfig<Record<string, unknown>, DeltaSlot>
    Tabs?: ComponentConfig<{ roving?: boolean }, TabsSlot>
    SegmentedControl?: ComponentConfig<{ roving?: boolean }, SegmentedControlSlot>
    Stepper?: ComponentConfig<Record<string, unknown>>
    Menu?: ComponentConfig<Record<string, unknown>>
    Dropdown?: ComponentConfig<Record<string, unknown>, DropdownSlot>
    Modal?: ComponentConfig<ModalProps, ModalSlot>
    Drawer?: ComponentConfig<Record<string, unknown>, DrawerSlot>
    Popover?: ComponentConfig<Record<string, unknown>, PopoverSlot>
  }
  /** See `MotionPreferences`. Omit and the library animates. */
  motion?: MotionPreferences
}

export type ComponentName = keyof NonNullable<AmUiTheme['components']>

export interface SpinnerProps {
  size?: number
  className?: string
}

export interface AmUiContextValue {
  Spinner: React.ComponentType<SpinnerProps>
  theme: AmUiTheme
}

/**
 * Token-driven fallback ring. Uses `currentColor` so it inherits whatever
 * `text-*` context it sits in, matching the contract an app spinner should honour.
 */
export function DefaultSpinner({ size = 18, className = '' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em] ${className}`}
      style={{ width: size, height: size }}
    />
  )
}

const EMPTY_THEME: AmUiTheme = {}

const AmUiContext = React.createContext<AmUiContextValue>({
  Spinner: DefaultSpinner,
  theme: EMPTY_THEME,
})

export function AmUiProvider({
  children,
  spinner,
  theme,
}: {
  children: React.ReactNode
  /** Brand loading indicator. Omit to use the token-driven ring. */
  spinner?: React.ComponentType<SpinnerProps>
  /** Per-component defaults and class overrides. */
  theme?: AmUiTheme
}) {
  const value = React.useMemo<AmUiContextValue>(
    () => ({ Spinner: spinner ?? DefaultSpinner, theme: theme ?? EMPTY_THEME }),
    [spinner, theme],
  )
  return <AmUiContext.Provider value={value}>{children}</AmUiContext.Provider>
}

export function useAmUi(): AmUiContextValue {
  return React.useContext(AmUiContext)
}

/** The active app spinner. Renders the fallback ring when no provider is mounted. */
export function Spinner(props: SpinnerProps) {
  const { Spinner: Impl } = useAmUi()
  return <Impl {...props} />
}

/**
 * Merge the theme's `defaultProps` under the call site's props.
 *
 * A prop explicitly set to `undefined` must not clobber the theme default —
 * `<Button variant={maybeVariant} />` with nothing to pass should still get the
 * theme's choice — so undefined values are stripped before merging.
 */
export function useComponentTheme<P extends object>(
  name: ComponentName,
  props: P,
): { props: P; className: ClassValue } {
  const { theme } = useAmUi()
  const config = theme.components?.[name] as ComponentConfig<P> | undefined

  return React.useMemo(() => {
    if (!config) return { props, className: undefined }
    const defined: Record<string, unknown> = {}
    for (const key in props) {
      if (props[key] !== undefined) defined[key] = props[key]
    }
    return {
      props: { ...(config.defaultProps as object), ...defined } as P,
      className: config.className,
    }
  }, [config, props])
}

/** A per-instance slot override: `classNames={{ panel: '…' }}`. Merged after the theme's slot. */
export type SlotClassNames<S extends string> = Partial<Record<S, ClassValue>>

/** Shared so a component with no themed slots gets a stable reference. */
const EMPTY_SLOTS: Readonly<Record<string, ClassValue>> = Object.freeze({})

type SlotsOf<N extends ComponentName> =
  NonNullable<NonNullable<AmUiTheme['components']>[N]> extends ComponentConfig<infer _P, infer S> ? S : string

/**
 * The slot classes for a compound component: the theme's, then the instance's
 * own `classNames` prop (0.4.6) on top. Returns the shared empty object when
 * neither names anything. Merge each one after the element's default classes
 * and before the call site's `className`, through `withSlot` so an absent slot
 * is a no-op.
 *
 * Per element: default classes → theme slot → `classNames[slot]` → `className`
 * (the last only where the component has one for that element, i.e. its root).
 */
export function useComponentSlots<N extends ComponentName>(
  name: N,
  local?: Partial<Record<SlotsOf<N>, ClassValue>>,
): Partial<Record<SlotsOf<N>, ClassValue>> {
  const { theme } = useAmUi()
  const themed = (theme.components?.[name] as ComponentConfig<unknown> | undefined)?.slots as
    | Partial<Record<string, ClassValue>>
    | undefined
  if (!local) return (themed ?? EMPTY_SLOTS) as Partial<Record<SlotsOf<N>, ClassValue>>
  if (!themed) return local
  const merged: Record<string, ClassValue> = { ...themed }
  for (const key in local) {
    const value = (local as Record<string, ClassValue>)[key]
    merged[key] = merged[key] ? [merged[key], value] : value
  }
  return merged as Partial<Record<SlotsOf<N>, ClassValue>>
}

/**
 * `base` untouched when every extra is empty, `cn(base, ...extras)` otherwise.
 *
 * The untouched path is the point: a component with no theme must render the
 * exact string it rendered before slots existed — byte for byte, not merely
 * "equivalent after tailwind-merge" — because the CMS sets no theme and its
 * markup must not move. Internal; not part of the public surface.
 */
export function withSlot(base: string, ...extras: ClassValue[]): string {
  return extras.some(Boolean) ? cn(base, ...extras) : base
}
