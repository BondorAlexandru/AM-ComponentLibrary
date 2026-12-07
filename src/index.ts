/**
 * @am/ui — the AM shared design system.
 *
 * Consumers MUST point Tailwind at this package's built output, or every class
 * string below is purged and the components render unstyled:
 *
 *   @source "../node_modules/@am/ui/dist";
 *
 * See docs/TOKENS.md for the token contract and README.md for setup.
 */

export { cn, type ClassValue } from './lib/cn.js'
export { formatNumber, formatBytes } from './lib/format.js'
// Focus trap + Escape + focus restore for any custom dialog an app still owns.
export { useDialogA11y } from './lib/useDialogA11y.js'

export {
  AmUiProvider,
  DefaultSpinner,
  Spinner,
  useAmUi,
  useComponentTheme,
  useComponentSlots,
  type AmUiContextValue,
  type AmUiTheme,
  type ComponentConfig,
  type ComponentName,
  type MotionPreferences,
  type SpinnerProps,
  type ModalSlot,
  type DrawerSlot,
  type TabsSlot,
  type SegmentedControlSlot,
  type PopoverSlot,
  type DropdownSlot,
  type EmptyStateSlot,
  type ProgressBarSlot,
  type StatSlot,
  type DeltaSlot,
  type SegmentedBarSlot,
  type ButtonSlot,
  type RangeSlot,
  type AvatarSlot,
  type TagInputSlot,
  type RadioCardsSlot,
  type SlotClassNames,
} from './theme.js'

// The `asChild` implementation, exported so an app can build its own polymorphic
// component on the same merge rules.
export { Slot } from './lib/Slot.js'

// The motion layer — the scale, the shared variants, and the four primitives
// that CSS cannot express (scroll reveal, height collapse, stagger, counting).
// Also available as `@am/ui/motion` on its own.
export {
  EASE,
  EASE_IN_OUT,
  DURATION,
  SPRING,
  STAGGER,
  VIEWPORT,
  tween,
  fade,
  rise,
  pop,
  popCentered,
  slideFrom,
  staggerList,
  riseItem,
  collapse,
  AmUiMotionConfig,
  Reveal,
  Collapse,
  Stagger,
  StaggerItem,
  AnimatedNumber,
  useMotionEnabled,
  useVariants,
  instantVariants,
  type DurationName,
  type SpringName,
  type RevealProps,
  type CollapseProps,
  type StaggerProps,
  type AnimatedNumberProps,
} from './motion/index.js'

// The geometry scale. Every value is a CSS var with today's rendering as its
// fallback, so defining one restyles the library and defining none changes nothing.
export { H, R, T, GEOMETRY_TOKENS } from './tokens/geometry.js'

// Canonical CMS primitives — class strings frozen, see docs/CONTRIBUTING.md.
export {
  Button,
  IconButton,
  buttonVariants,
  iconButtonVariants,
  type ButtonProps,
  type IconButtonProps,
  type ButtonVariants,
  type IconButtonVariants,
} from './primitives/Button.js'
export { Badge, Tag, Status } from './primitives/Badge.js'
export { Card, CardHeader, CardFooter, CardSection } from './primitives/Card.js'
export { ConfirmDialog } from './primitives/ConfirmDialog.js'
export { Dropdown, type DropdownOption, type DropdownChangeEvent } from './primitives/Dropdown.js'
export { EmptyState, EmptyDocumentsIcon, EmptySearchIcon, EmptyImageIcon } from './primitives/EmptyState.js'
export { Form } from './primitives/Form.js'
export type { RangeProps } from './primitives/Range.js'
export type { TagInputProps } from './primitives/TagInput.js'
export { Avatar, type AvatarProps, type AvatarSize } from './primitives/Avatar.js'
export { RadioCards, type RadioCardsProps, type RadioCardOption } from './primitives/RadioCards.js'
export { Menu, type MenuItem as MenuItemDescriptor } from './primitives/Menu.js'
export { MediaThumb, isVideoUrl, type MediaThumbProps } from './primitives/MediaThumb.js'
export { Skeleton } from './primitives/Skeleton.js'
export { Toast, ToastContainer, useToast, type ToastItem, type ToastType } from './primitives/Toast.js'
export {
  Delta,
  KpiCard,
  BarList,
  ScoreGauge,
  SectionCard,
  EmptyHint,
  type CountRow,
} from './primitives/Metrics.js'

// Primitives contributed from AM Campaigns — new to the CMS, which is unaffected.
export { Pill } from './primitives/Pill.js'
export { Modal, Drawer, type ModalProps } from './primitives/Overlay.js'
export { Popover, MenuItem, MenuLabel, MenuSeparator } from './primitives/Popover.js'
export { Stat, ProgressBar, SegmentedBar, type BarSegment } from './primitives/Metrics.js'
export { Tabs, SegmentedControl, type TabItem } from './primitives/Tabs.js'
export { Stepper, type Step } from './primitives/Stepper.js'

export {
  TIER1_COLOR_TOKENS,
  TIER2_TOKENS,
  TIER2_ANIMATIONS,
  CMS_TOKEN_MAP,
  CAMPAIGNS_TOKEN_MAP,
  findMissingTokens,
  type Tier1ColorToken,
  type TokenMap,
} from './tokens/contract.js'
