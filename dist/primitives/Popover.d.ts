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
import { type ReactNode } from 'react';
import { type PopoverSlot, type SlotClassNames } from '../theme.js';
/** Lightweight popover — click to open, click-away or Escape to close. */
export declare function Popover({ trigger, children, align, width, className, classNames, }: {
    trigger: (props: {
        open: boolean;
        toggle: () => void;
    }) => ReactNode;
    children: (close: () => void) => ReactNode;
    align?: 'left' | 'right';
    width?: string;
    className?: string;
    /** Per-instance slot classes. Only `panel` is read here; the menu parts take their own. */
    classNames?: SlotClassNames<PopoverSlot>;
}): import("react").JSX.Element;
export declare function MenuItem({ children, onClick, icon, danger, active, classNames, }: {
    children: ReactNode;
    onClick?: () => void;
    icon?: ReactNode;
    danger?: boolean;
    active?: boolean;
    /** Per-instance slot classes — `item` and `itemActive` are read. */
    classNames?: SlotClassNames<PopoverSlot>;
}): import("react").JSX.Element;
export declare function MenuLabel({ children, classNames, }: {
    children: ReactNode;
    /** Per-instance slot classes — `label` is read. */
    classNames?: SlotClassNames<PopoverSlot>;
}): import("react").JSX.Element;
export declare function MenuSeparator({ classNames, }?: {
    /** Per-instance slot classes — `separator` is read. */
    classNames?: SlotClassNames<PopoverSlot>;
}): import("react").JSX.Element;
//# sourceMappingURL=Popover.d.ts.map