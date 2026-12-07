/**
 * Form.TagInput — a field that holds a list of short strings as removable tags.
 * Library-original (0.4.6), added for AM Campaigns (Flute) at the product
 * owner's request; the CMS does not use it yet.
 *
 * Same box as `Form.TextInput` (field height, control radius, `bg-input`,
 * `border-line`, accent focus ring) so the two sit in one form without a seam.
 *
 * Keyboard: Enter or comma adds the typed text; Backspace in an empty input
 * removes the last tag; with suggestions open, ArrowUp/Down move and Enter
 * picks; Escape closes them. Pasting "a, b, c" adds three tags. Leaving the
 * field adds whatever is still typed, so nothing is silently dropped.
 *
 * With `suggestions`, the input is an ARIA combobox and the list a listbox.
 * Duplicates (case-insensitive) are never added.
 */
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from 'react';
import { cn } from '../lib/cn.js';
import { IconButton } from './Button.js';
import { X } from '../icons/index.js';
import { useComponentSlots, useComponentTheme, withSlot } from '../theme.js';
/** Min-heights mirror TextInput's heights; the box grows as tags wrap. */
const SIZE = {
    sm: 'min-h-[var(--am-h-field-sm,32px)] text-sm',
    md: 'min-h-[var(--am-h-field-md,40px)] text-[length:var(--am-text-field-md,13.5px)]',
    lg: 'min-h-[var(--am-h-field-lg,48px)] text-lg',
};
export function TagInput(inProps) {
    const { props, className: themeClassName } = useComponentTheme('TagInput', inProps);
    const { value, onChange, placeholder, suggestions, id, 'aria-label': ariaLabel, disabled, error, size = 'md', className, classNames, } = props;
    const slots = useComponentSlots('TagInput', classNames);
    const autoId = useId();
    const inputId = id ?? autoId;
    const listId = `${autoId}-list`;
    const inputRef = useRef(null);
    const [draft, setDraft] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const has = (t) => value.some((v) => v.toLowerCase() === t.toLowerCase());
    const matches = useMemo(() => {
        if (!suggestions?.length)
            return [];
        const q = draft.trim().toLowerCase();
        return suggestions.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()) && (!q || s.toLowerCase().includes(q)));
    }, [suggestions, draft, value]);
    const listOpen = open && matches.length > 0 && !disabled;
    const add = (raw) => {
        const next = [...value];
        for (const r of raw) {
            const t = r.trim();
            if (t && !next.some((v) => v.toLowerCase() === t.toLowerCase()))
                next.push(t);
        }
        if (next.length !== value.length)
            onChange(next);
        setDraft('');
        setActive(-1);
    };
    const remove = (i) => {
        onChange(value.filter((_, j) => j !== i));
        inputRef.current?.focus();
    };
    const onKeyDown = (e) => {
        if (listOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            setActive((i) => (e.key === 'ArrowDown' ? Math.min(matches.length - 1, i + 1) : Math.max(-1, i - 1)));
            return;
        }
        if (e.key === 'Escape' && listOpen) {
            e.preventDefault();
            setOpen(false);
            return;
        }
        if (e.key === 'Enter' || e.key === ',') {
            const picked = listOpen && active >= 0 ? matches[active] : undefined;
            if (picked || draft.trim()) {
                e.preventDefault();
                add([picked ?? draft]);
            }
            else if (e.key === ',') {
                e.preventDefault();
            }
            return;
        }
        if (e.key === 'Backspace' && draft === '' && value.length > 0) {
            e.preventDefault();
            onChange(value.slice(0, -1));
        }
    };
    return (_jsxs("div", { className: "relative min-w-0", children: [_jsxs("div", { 
                // A click anywhere on the box lands in the text input, like a field.
                onMouseDown: (e) => {
                    if (e.target === e.currentTarget) {
                        e.preventDefault();
                        inputRef.current?.focus();
                    }
                }, className: cn('flex w-full cursor-text flex-wrap items-center gap-1.5 rounded-[var(--am-radius-control,8px)] border bg-input px-[7px] py-[5px] text-ink transition-colors focus-within:border-[1.5px] focus-within:ring-2 focus-within:ring-offset-0', SIZE[size], error
                    ? 'border-danger-accent focus-within:border-danger-accent focus-within:ring-danger-accent/30'
                    : 'border-line focus-within:border-accent focus-within:ring-accent/30', disabled && 'cursor-not-allowed opacity-60', themeClassName, slots.root, className), children: [value.map((t, i) => (_jsxs("span", { className: withSlot('inline-flex h-6 max-w-full items-center gap-1 rounded-[var(--am-radius-chip,6px)] border border-hairline bg-surface pl-2 pr-1 text-[12.5px] text-ink', slots.tag), children: [_jsx("span", { className: "truncate", children: t }), _jsx(IconButton, { variant: "bare", size: "auto", "aria-label": `Remove ${t}`, disabled: disabled, onClick: () => remove(i), icon: _jsx(X, { size: 12 }), className: slots.tagRemove ? cn(slots.tagRemove) : undefined })] }, `${t}-${i}`))), _jsx("input", { ref: inputRef, id: inputId, type: "text", value: draft, disabled: disabled, placeholder: value.length === 0 ? placeholder : undefined, "aria-label": ariaLabel, "aria-invalid": error || undefined, role: suggestions ? 'combobox' : undefined, "aria-autocomplete": suggestions ? 'list' : undefined, "aria-expanded": suggestions ? listOpen : undefined, "aria-controls": suggestions ? listId : undefined, "aria-activedescendant": listOpen && active >= 0 ? `${listId}-${active}` : undefined, onChange: (e) => {
                            const v = e.target.value;
                            // A pasted or typed comma splits: everything before the last one is committed.
                            if (v.includes(',')) {
                                const parts = v.split(',');
                                const rest = parts.pop() ?? '';
                                add(parts);
                                setDraft(rest.trimStart());
                            }
                            else {
                                setDraft(v);
                            }
                            setOpen(true);
                            setActive(-1);
                        }, onKeyDown: onKeyDown, onFocus: () => setOpen(true), onBlur: () => {
                            setOpen(false);
                            if (draft.trim() && !has(draft.trim()))
                                add([draft]);
                            else
                                setDraft('');
                        }, className: withSlot('h-6 min-w-[6ch] flex-1 bg-transparent px-1 outline-none placeholder:text-ink-3 disabled:cursor-not-allowed', slots.input) })] }), suggestions && (_jsx("div", { id: listId, role: "listbox", "aria-label": ariaLabel ? `${ariaLabel} suggestions` : 'Suggestions', hidden: !listOpen, className: withSlot('absolute inset-x-0 top-full z-40 mt-1 max-h-[240px] overflow-y-auto rounded-[var(--am-radius-panel,10px)] border border-hairline bg-surface p-[6px] shadow-raised', slots.listbox), children: listOpen &&
                    matches.map((s, i) => (_jsx("div", { id: `${listId}-${i}`, role: "option", "aria-selected": i === active, 
                        // mousedown, not click: the input's blur would fire first and close the list.
                        onMouseDown: (e) => {
                            e.preventDefault();
                            add([s]);
                        }, onMouseEnter: () => setActive(i), className: withSlot(cn('cursor-pointer rounded-[var(--am-radius-control,8px)] px-[10px] py-[7px] text-[13px]', i === active ? 'bg-input text-ink' : 'text-ink-2'), slots.option, i === active && slots.optionActive), children: s }, s))) }))] }));
}
//# sourceMappingURL=TagInput.js.map