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
import { type ReactNode } from 'react';
import { type RangeSlot, type SlotClassNames } from '../theme.js';
export interface RangeProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Visible label above the track; also names the input. */
    label?: ReactNode;
    /** Show the formatted value at the end of the label row. Default true when there is a label. */
    showValue?: boolean;
    /**
     * Diameter of the drawn thumb in px (0.4.7). Default 16. Drives the thumb's
     * size, the fill/thumb position maths and the native thumb's hit area, so a
     * bigger thumb still reaches both ends exactly under the pointer. If you
     * resize the thumb with a slot instead, the hit area will not follow — use
     * this. Settable app-wide through `theme.components.Range.defaultProps`.
     */
    thumbSize?: number;
    /** Formats the visible value and `aria-valuetext`, e.g. `(v) => \`${v}%\``. */
    formatValue?: (value: number) => string;
    disabled?: boolean;
    id?: string;
    name?: string;
    /** Names the control when there is no visible label. */
    'aria-label'?: string;
    /** Appended to the root, last. */
    className?: string;
    /** Per-instance slot classes, after the theme's. */
    classNames?: SlotClassNames<RangeSlot>;
}
export declare function Range(inProps: RangeProps): import("react").JSX.Element;
//# sourceMappingURL=Range.d.ts.map