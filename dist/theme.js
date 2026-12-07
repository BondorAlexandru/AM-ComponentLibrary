'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
import { cn } from './lib/cn.js';
/**
 * Token-driven fallback ring. Uses `currentColor` so it inherits whatever
 * `text-*` context it sits in, matching the contract an app spinner should honour.
 */
export function DefaultSpinner({ size = 18, className = '' }) {
    return (_jsx("span", { role: "status", "aria-label": "Loading", className: `inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent align-[-0.125em] ${className}`, style: { width: size, height: size } }));
}
const EMPTY_THEME = {};
const AmUiContext = React.createContext({
    Spinner: DefaultSpinner,
    theme: EMPTY_THEME,
});
export function AmUiProvider({ children, spinner, theme, }) {
    const value = React.useMemo(() => ({ Spinner: spinner ?? DefaultSpinner, theme: theme ?? EMPTY_THEME }), [spinner, theme]);
    return _jsx(AmUiContext.Provider, { value: value, children: children });
}
export function useAmUi() {
    return React.useContext(AmUiContext);
}
/** The active app spinner. Renders the fallback ring when no provider is mounted. */
export function Spinner(props) {
    const { Spinner: Impl } = useAmUi();
    return _jsx(Impl, { ...props });
}
/**
 * Merge the theme's `defaultProps` under the call site's props.
 *
 * A prop explicitly set to `undefined` must not clobber the theme default —
 * `<Button variant={maybeVariant} />` with nothing to pass should still get the
 * theme's choice — so undefined values are stripped before merging.
 */
export function useComponentTheme(name, props) {
    const { theme } = useAmUi();
    const config = theme.components?.[name];
    return React.useMemo(() => {
        if (!config)
            return { props, className: undefined };
        const defined = {};
        for (const key in props) {
            if (props[key] !== undefined)
                defined[key] = props[key];
        }
        return {
            props: { ...config.defaultProps, ...defined },
            className: config.className,
        };
    }, [config, props]);
}
/** Shared so a component with no themed slots gets a stable reference. */
const EMPTY_SLOTS = Object.freeze({});
/**
 * The slot classes for a compound component: the theme's, then the instance's
 * own `classNames` prop (0.4.6) on top. Returns the shared empty object when
 * neither names anything. Merge each one after the element's default classes
 * and before the call site's `className`, through `withSlot` so an absent slot
 * is a no-op.
 *
 * Per element: default classes → theme slot → `classNames[slot]` → `className`
 * (the last only where the component has one for that element, i.e. its root).
 */
export function useComponentSlots(name, local) {
    const { theme } = useAmUi();
    const themed = theme.components?.[name]?.slots;
    if (!local)
        return (themed ?? EMPTY_SLOTS);
    if (!themed)
        return local;
    const merged = { ...themed };
    for (const key in local) {
        const value = local[key];
        merged[key] = merged[key] ? [merged[key], value] : value;
    }
    return merged;
}
/**
 * `base` untouched when every extra is empty, `cn(base, ...extras)` otherwise.
 *
 * The untouched path is the point: a component with no theme must render the
 * exact string it rendered before slots existed — byte for byte, not merely
 * "equivalent after tailwind-merge" — because the CMS sets no theme and its
 * markup must not move. Internal; not part of the public surface.
 */
export function withSlot(base, ...extras) {
    return extras.some(Boolean) ? cn(base, ...extras) : base;
}
//# sourceMappingURL=theme.js.map