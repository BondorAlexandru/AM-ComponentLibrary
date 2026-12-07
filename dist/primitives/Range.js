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
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import { cn } from '../lib/cn.js';
import { useComponentSlots, useComponentTheme, withSlot } from '../theme.js';
/** The original 16px classes — unchanged since 0.4.6. */
const FIXED = {
    row: 'relative flex h-5 items-center',
    fill: 'bg-accent h-full w-[calc(var(--am-range-frac)*(100%-16px)+8px)] rounded-full',
    input: 'peer relative z-10 m-0 h-5 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:opacity-0 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:opacity-0',
    thumb: 'bg-surface border-accent pointer-events-none absolute left-[calc(var(--am-range-frac)*(100%-16px))] h-4 w-4 rounded-full border-2 shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-canvas',
};
/**
 * The same, driven by `--am-range-thumb` (set inline from `thumbSize`). Every
 * class is a literal Tailwind can see; only the variable's value is runtime.
 * The row is at least 20px and otherwise as tall as the thumb.
 */
const SIZED = {
    row: 'relative flex h-[max(20px,var(--am-range-thumb))] items-center',
    fill: 'bg-accent h-full w-[calc(var(--am-range-frac)*(100%-var(--am-range-thumb))+var(--am-range-thumb)/2)] rounded-full',
    input: 'peer relative z-10 m-0 h-[max(20px,var(--am-range-thumb))] w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed [&::-moz-range-thumb]:h-[var(--am-range-thumb)] [&::-moz-range-thumb]:w-[var(--am-range-thumb)] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:opacity-0 [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-[var(--am-range-thumb)] [&::-webkit-slider-thumb]:w-[var(--am-range-thumb)] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:opacity-0',
    thumb: 'bg-surface border-accent pointer-events-none absolute left-[calc(var(--am-range-frac)*(100%-var(--am-range-thumb)))] h-[var(--am-range-thumb)] w-[var(--am-range-thumb)] rounded-full border-2 shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-canvas',
};
export function Range(inProps) {
    const { props, className: themeClassName } = useComponentTheme('Range', inProps);
    const { value, onChange, min = 0, max = 100, step = 1, label, showValue, formatValue, disabled, id, name, 'aria-label': ariaLabel, className, classNames, thumbSize, } = props;
    const slots = useComponentSlots('Range', classNames);
    // 16 (or unset) keeps the original literal classes, so existing output is
    // byte-identical; any other size switches to the variable-driven set below.
    const sized = thumbSize != null && thumbSize !== 16;
    const c = sized ? SIZED : FIXED;
    const autoId = useId();
    const inputId = id ?? autoId;
    const span = max - min;
    const frac = span <= 0 ? 0 : Math.min(1, Math.max(0, (value - min) / span));
    const text = formatValue ? formatValue(value) : String(value);
    const withValue = showValue ?? label != null;
    return (_jsxs("div", { className: cn('min-w-0', disabled && 'opacity-50', themeClassName, slots.root, className), children: [(label != null || withValue) && (_jsxs("div", { className: withSlot('mb-1.5 flex items-baseline justify-between gap-3', slots.labelRow), children: [label != null && (_jsx("label", { htmlFor: inputId, className: withSlot('text-ink-2 truncate text-[12px]', slots.label), children: label })), withValue && (
                    // The input announces its own value; this copy is for the eye.
                    _jsx("span", { "aria-hidden": true, className: withSlot('text-ink shrink-0 text-[12px] font-medium tabular-nums', slots.value), children: text }))] })), _jsxs("div", { className: c.row, style: (sized
                    ? { '--am-range-frac': frac, '--am-range-pct': `${frac * 100}%`, '--am-range-thumb': `${thumbSize}px` }
                    : { '--am-range-frac': frac, '--am-range-pct': `${frac * 100}%` }), children: [_jsx("div", { "aria-hidden": true, className: withSlot('bg-input absolute inset-x-0 h-1.5 overflow-hidden rounded-full', slots.track), children: _jsx("div", { className: withSlot(c.fill, slots.fill) }) }), _jsx("input", { id: inputId, type: "range", name: name, min: min, max: max, step: step, value: value, disabled: disabled, "aria-label": label == null ? ariaLabel : undefined, "aria-valuetext": formatValue ? text : undefined, onChange: (e) => onChange(Number(e.target.value)), className: c.input }), _jsx("span", { "aria-hidden": true, className: withSlot(c.thumb, slots.thumb) })] })] }));
}
//# sourceMappingURL=Range.js.map