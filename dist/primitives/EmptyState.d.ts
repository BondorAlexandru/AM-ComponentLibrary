/**
 * EmptyState — extracted verbatim from the CMS implementation.
 *
 * `chrome` is the one addition: the CMS always draws the surface card
 * (border + radius), which is right for a full-page empty list. AM Campaigns
 * renders empty states *inside* already-carded panels, where a second border
 * reads as a bug. `chrome` defaults to `true`, so the CMS is unchanged.
 */
import type { ReactNode } from 'react';
import { type EmptyStateSlot, type SlotClassNames } from '../theme.js';
export interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    /** Draw the surface card around the state. `false` for nesting inside a panel. */
    chrome?: boolean;
    /** Per-instance slot classes, after the theme's slots and before `className`. */
    classNames?: SlotClassNames<EmptyStateSlot>;
}
export declare function EmptyState(inProps: EmptyStateProps): import("react").JSX.Element;
export declare function EmptyDocumentsIcon({ className }: {
    className?: string;
}): import("react").JSX.Element;
export declare function EmptySearchIcon({ className }: {
    className?: string;
}): import("react").JSX.Element;
export declare function EmptyImageIcon({ className }: {
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=EmptyState.d.ts.map