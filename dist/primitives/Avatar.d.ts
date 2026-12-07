/**
 * Avatar — a person or organisation as a small round mark. Library-original
 * (0.4.6), added for AM Campaigns (Flute) at the product owner's request; the
 * CMS does not use it yet.
 *
 * Shows `src` when it loads and falls back to initials when it is missing or
 * fails. `tint` is a className rather than a colour union, for the reason Pill's
 * tone is: an app's set of person colours is domain data, not library variants.
 */
import { type AvatarSlot, type SlotClassNames } from '../theme.js';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export interface AvatarProps {
    /** Who it is. Builds the initials and the accessible name. */
    name: string;
    /** Image URL. Missing, empty, or failing to load → initials. */
    src?: string | null;
    /** Override the computed initials (at most two characters are shown). */
    initials?: string;
    size?: AvatarSize;
    /** Fill + text classes for the initials, e.g. `bg-ok text-on-ok`. Default `bg-accent-soft text-accent-text`. */
    tint?: string;
    /**
     * Decorative: hidden from assistive tech, because the name is already
     * written next to it. Default false — the avatar is an image named `name`.
     */
    decorative?: boolean;
    /** Appended to the root, last. */
    className?: string;
    /** Per-instance slot classes, after the theme's. */
    classNames?: SlotClassNames<AvatarSlot>;
}
/** First letter of the first and last words: "Ana Maria Pop" → "AP". */
export declare function initialsOf(name: string): string;
export declare function Avatar(inProps: AvatarProps): import("react").JSX.Element;
//# sourceMappingURL=Avatar.d.ts.map