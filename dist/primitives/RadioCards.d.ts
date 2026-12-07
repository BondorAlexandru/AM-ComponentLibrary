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
import { type ReactNode } from 'react';
import { type RadioCardsSlot, type SlotClassNames } from '../theme.js';
export interface RadioCardOption<T extends string = string> {
    value: T;
    label: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    disabled?: boolean;
}
export interface RadioCardsProps<T extends string = string> {
    options: RadioCardOption<T>[];
    /** Controlled. `undefined` = nothing chosen yet. */
    value: T | undefined;
    onChange: (value: T) => void;
    /** Cards per row from the `sm` breakpoint up; one column below it. Default 2. */
    columns?: 1 | 2 | 3 | 4;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    disabled?: boolean;
    /** Appended to the root, last. */
    className?: string;
    /** Per-instance slot classes, after the theme's. */
    classNames?: SlotClassNames<RadioCardsSlot>;
}
export declare function RadioCards<T extends string>(inProps: RadioCardsProps<T>): import("react").JSX.Element;
//# sourceMappingURL=RadioCards.d.ts.map