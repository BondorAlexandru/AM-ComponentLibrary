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
import { type SlotClassNames, type TagInputSlot } from '../theme.js';
export interface TagInputProps {
    value: string[];
    onChange: (value: string[]) => void;
    placeholder?: string;
    /** Offered as you type — those already added are left out. */
    suggestions?: string[];
    /** Goes on the text input, so `<label htmlFor>` names it. */
    id?: string;
    'aria-label'?: string;
    disabled?: boolean;
    /** Danger border, as `Form.TextInput`'s `error`. */
    error?: boolean;
    size?: 'sm' | 'md' | 'lg';
    /** Appended to the root (the field box), last. */
    className?: string;
    /** Per-instance slot classes, after the theme's. */
    classNames?: SlotClassNames<TagInputSlot>;
}
export declare function TagInput(inProps: TagInputProps): import("react").JSX.Element;
//# sourceMappingURL=TagInput.d.ts.map