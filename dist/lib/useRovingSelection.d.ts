import { type KeyboardEvent } from 'react';
/**
 * Roving tabindex with selection following focus — the keyboard model of a
 * tablist with automatic activation, and of a radio group.
 *
 * One item is in the Tab order: the selected one, or the first enabled one
 * when nothing selectable is selected. Left/Right (and Up/Down, for vertical
 * habits) move to the previous/next enabled item, wrapping at the ends;
 * Home/End jump. Moving focus selects.
 *
 * When `enabled` is false it returns `undefined` tabIndexes and a no-op key
 * handler, so a component that has not opted in renders exactly as before.
 */
export declare function useRovingSelection<T extends string>(items: {
    id: T;
    disabled?: boolean;
}[], value: T | undefined, onChange: (id: T) => void, enabled: boolean): {
    tabIndex: (i: number) => number | undefined;
    onKeyDown: (e: KeyboardEvent, i: number) => void;
    ref: (i: number) => (el: HTMLElement | null) => void;
};
//# sourceMappingURL=useRovingSelection.d.ts.map