/**
 * Avatar — a person or organisation as a small round mark. Library-original
 * (0.4.6), added for AM Campaigns (Flute) at the product owner's request; the
 * CMS does not use it yet.
 *
 * Shows `src` when it loads and falls back to initials when it is missing or
 * fails. `tint` is a className rather than a colour union, for the reason Pill's
 * tone is: an app's set of person colours is domain data, not library variants.
 */
'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { cn } from '../lib/cn.js';
import { useComponentSlots, useComponentTheme, withSlot } from '../theme.js';
/** 20 · 24 · 32 · 40 · 48 · 64px. Literal strings so Tailwind can see them. */
const SIZE = {
    xs: 'h-5 w-5 text-[8.5px]',
    sm: 'h-6 w-6 text-[10px]',
    md: 'h-8 w-8 text-[12px]',
    lg: 'h-10 w-10 text-[14px]',
    xl: 'h-12 w-12 text-[16px]',
    '2xl': 'h-16 w-16 text-[21px]',
};
/** First letter of the first and last words: "Ana Maria Pop" → "AP". */
export function initialsOf(name) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0)
        return '?';
    const first = words[0][0] ?? '';
    const last = words.length > 1 ? (words[words.length - 1][0] ?? '') : '';
    return (first + last).toUpperCase();
}
export function Avatar(inProps) {
    const { props, className: themeClassName } = useComponentTheme('Avatar', inProps);
    const { name, src, initials, size = 'md', tint, decorative = false, className, classNames } = props;
    const slots = useComponentSlots('Avatar', classNames);
    const [failed, setFailed] = useState(false);
    // A new src gets a fresh chance to load.
    useEffect(() => setFailed(false), [src]);
    const showImage = !!src && !failed;
    return (_jsx("span", { role: decorative ? undefined : 'img', "aria-label": decorative ? undefined : name, "aria-hidden": decorative || undefined, title: decorative ? undefined : name, className: cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold select-none', SIZE[size], tint ?? 'bg-accent-soft text-accent-text', themeClassName, slots.root, className), children: showImage ? (_jsx("img", { src: src, alt: "", onError: () => setFailed(true), className: withSlot('h-full w-full object-cover', slots.image) })) : (_jsx("span", { "aria-hidden": true, className: withSlot('leading-none tracking-[0.02em]', slots.initials), children: (initials ?? initialsOf(name)).slice(0, 2) })) }));
}
//# sourceMappingURL=Avatar.js.map