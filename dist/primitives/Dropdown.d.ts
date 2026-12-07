/**
 * Dropdown — fully custom, token-styled replacement for native <select>.
 *
 * Native selects render an OS popup that can't be themed; this renders its own
 * listbox (same portal/flip logic as ui/Menu). Drop-in friendly: it accepts
 * <option> children like a real select and calls onChange with a synthetic
 * { target: { value } }, so existing `(e) => e.target.value` handlers work.
 */
import React, { ReactNode } from 'react';
import { type DropdownSlot, type SlotClassNames } from '../theme.js';
export interface DropdownOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}
export interface DropdownChangeEvent {
    target: {
        value: string;
    };
}
interface DropdownProps {
    value: string | undefined;
    onChange: (e: DropdownChangeEvent) => void;
    /** Either pass options, or <option> children (parsed like a native select). */
    options?: DropdownOption[];
    children?: ReactNode;
    placeholder?: string;
    disabled?: boolean;
    /** Trigger styling. Overrides the default field look entirely when set. */
    className?: string;
    'aria-label'?: string;
    title?: string;
    /** Goes on the trigger, so a `<label htmlFor>` names it like a native select. */
    id?: string;
    /**
     * Form integration. With either set, a visually hidden native `<select>`
     * carries the value, so the surrounding form submits it and `required` gets
     * the browser's own validation — the two things a custom listbox otherwise
     * silently loses.
     */
    name?: string;
    required?: boolean;
    form?: string;
    /** Per-instance slot classes, after the theme's slots and before `className`. */
    classNames?: SlotClassNames<DropdownSlot>;
}
export declare function Dropdown({ value, onChange, options, children, placeholder, disabled, className, 'aria-label': ariaLabel, title, id, name, required, form, classNames, }: DropdownProps): React.JSX.Element;
export {};
//# sourceMappingURL=Dropdown.d.ts.map