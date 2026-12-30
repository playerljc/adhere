import { type ReactNode } from 'react';
import type { GlassTempo } from "./engine.js";
import type { GlassSurface } from "./glass-surface.js";
export type GlassSelectOption = {
    value: string;
    label: ReactNode;
    disabled?: boolean;
    /** The heading it stands under. Options of one group stand next to each other. */
    group?: string;
};
export type GlassSelectProps = {
    label: ReactNode;
    options: GlassSelectOption[];
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    /** A field over the options that narrows them as you type; the text is its placeholder and its name (`Search cities`). For a long list. An option whose label is not plain text is found by its text on the page. */
    search?: string;
    /** Shown when nothing matches the search. Defaults to the localized empty message. */
    empty?: ReactNode;
    disabled?: boolean;
    name?: string;
    /** `quick`: it opens in 250 ms and shuts in 200 (Emil Kowalski's timings for a list that opens), the same motion played faster. Default: the page's tempo (`setGlassTempo`), else `default`, the time it was made with. */
    tempo?: GlassTempo;
    /** Which glass the control is made of: `hybrid`, the kit's own `liquid` or the milky `frosted` (see glass-surface.tsx). Default: the nearest GlassSurfaceProvider's, else `hybrid`. */
    surface?: GlassSurface;
    className?: string;
};
export declare function GlassSelect({ label, options, value, defaultValue, onValueChange, placeholder, search, empty: ownEmpty, disabled, name, tempo, surface, className }: GlassSelectProps): import("react").JSX.Element;
export default GlassSelect;
