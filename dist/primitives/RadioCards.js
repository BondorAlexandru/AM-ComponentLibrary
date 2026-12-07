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
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { cn } from '../lib/cn.js';
import { useComponentSlots, useComponentTheme, withSlot } from '../theme.js';
const COLUMNS = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};
export function RadioCards(inProps) {
    const { props, className: themeClassName } = useComponentTheme('RadioCards', inProps);
    const { options, value, onChange, columns = 2, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, disabled, className, classNames, } = props;
    const slots = useComponentSlots('RadioCards', classNames);
    const refs = useRef([]);
    const enabled = options.map((o, i) => (!disabled && !o.disabled ? i : -1)).filter((i) => i >= 0);
    const checkedIdx = options.findIndex((o) => o.value === value);
    const tabStop = checkedIdx >= 0 && enabled.includes(checkedIdx) ? checkedIdx : (enabled[0] ?? -1);
    const select = (i) => {
        refs.current[i]?.focus();
        if (options[i].value !== value)
            onChange(options[i].value);
    };
    const onKeyDown = (e, i) => {
        if (enabled.length === 0)
            return;
        const pos = enabled.indexOf(i);
        let next;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight')
            next = enabled[(pos + 1) % enabled.length];
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')
            next = enabled[(pos - 1 + enabled.length) % enabled.length];
        else if (e.key === 'Home')
            next = enabled[0];
        else if (e.key === 'End')
            next = enabled[enabled.length - 1];
        if (next === undefined)
            return;
        e.preventDefault();
        select(next);
    };
    return (_jsx("div", { role: "radiogroup", "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-disabled": disabled || undefined, className: cn('grid gap-2', COLUMNS[columns], themeClassName, slots.root, className), children: options.map((o, i) => {
            const checked = o.value === value;
            const isDisabled = disabled || o.disabled;
            return (_jsxs("button", { ref: (el) => {
                    refs.current[i] = el;
                }, type: "button", role: "radio", "aria-checked": checked, disabled: isDisabled, tabIndex: i === tabStop ? 0 : -1, onClick: () => select(i), onKeyDown: (e) => onKeyDown(e, i), className: cn('flex w-full items-start gap-3 rounded-[var(--am-radius-card,var(--radius-card,12px))] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-1 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50', checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-accent/60', slots.card, checked && slots.cardActive), children: [o.icon && (_jsx("span", { "aria-hidden": true, className: withSlot(cn('mt-0.5 shrink-0', checked ? 'text-accent-text' : 'text-ink-2'), slots.icon, checked && slots.iconActive), children: o.icon })), _jsxs("span", { className: withSlot('min-w-0 flex-1', slots.text), children: [_jsx("span", { className: withSlot('text-ink block text-[13.5px] font-medium', slots.label), children: o.label }), o.description && (_jsx("span", { className: withSlot('text-ink-2 mt-0.5 block text-[12.5px] leading-relaxed', slots.description), children: o.description }))] })] }, o.value));
        }) }));
}
//# sourceMappingURL=RadioCards.js.map