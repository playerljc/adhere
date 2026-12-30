import { useGlassTokens, type GlassTokenValues } from "../theme/context.js";
import type { GlassDirection } from "../theme/types.js";
import { type GlassPhysics } from "../theme/engine.js";
import { type ReactNode, type RefObject } from 'react';
import { type GlassTempo } from "./engine.js";
import { type GlassOptics } from "./glass-layer.js";
import { type GlassPanelDark, type GlassSurface } from "./glass-surface.js";
/**
 * The same glass as a GlassCard's props, for a card that belongs to a surface and lies beside it
 * (a menu's submenu): `<GlassCard {...surfaceCard(usePanelDark())} />`.
 */
export declare const surfaceCard: (dark: GlassPanelDark) => {
    surface: GlassSurface;
    tint: number;
    blur: number;
    optics: GlassOptics;
};
/** The shared physics and shape of one popup: the anchor's canvas and the surface's both draw it. */
type PopupTokens = GlassTokenValues & {
    popupMotion?: GlassPhysics['popup'] & Pick<GlassPhysics, 'gooey' | 'morph' | 'menu'>;
};
type PopupSizing = PopupTokens & Pick<ReturnType<typeof useGlassTokens>, 'pixels' | 'cssLength'>;
declare function createMorph(matchWidth: boolean, opening: GlassPopupOpening, from: GlassPopupFrom, initial: PopupSizing, initialSurface: PopupSizing): {
    setTrigger: (canvas: HTMLCanvasElement | null) => () => void;
    setPanel: (canvas: HTMLCanvasElement | null, hold: HTMLElement | null, cardShadow: HTMLElement | null) => () => void;
    setTempo: (next: GlassTempo | undefined) => void;
    setSurface: (next: GlassSurface) => void;
    setTokens: (tokens: PopupSizing, panel: PopupSizing) => void;
};
export type GlassPopup = ReturnType<typeof createMorph>;
/**
 * How the surface comes out. `stretch`: it swells out of the control and holds on by a neck that
 * thins and snaps. `morph`: the control itself becomes the surface, which then lies over it (give
 * the content a negative `sideOffset`, the control's height). `grow`: the control's glass grows
 * into the surface wherever it lies (below, above or beside the control) and shrinks back.
 */
export type GlassPopupOpening = 'stretch' | 'morph' | 'grow';
/**
 * With `opening: 'morph'`, which way the surface comes into place. `top`: the control is thrown
 * down and the surface comes down from above. `bottom`: the other way up.
 */
export type GlassPopupFrom = 'top' | 'bottom';
/**
 * Classes that centre a popup over its control, whatever the control's height: UI SDK keeps that
 * height on the content (`--anchor-height`), so it is pulled back by half of it and then by half
 * of its own height. Always with a transform: UI SDK places the box as if it had none, while a
 * margin it would take for its own error and undo the moment the control moves (a hover's swell).
 */
export declare const OVER_CENTER = "[position-try-fallbacks:none]! data-[side=bottom]:-translate-y-1/2 data-[side=top]:translate-y-1/2 data-[side=bottom]:[transform:translateY(calc(var(--anchor-height)*-0.5))] data-[side=top]:[transform:translateY(calc(var(--anchor-height)*0.5))]";
/**
 * The popup a control inside may anchor: GlassDropdownMenu provides it, and a GlassButtonGroup
 * under it becomes the anchor, so the menu swells out of the whole group.
 */
/**
 * And classes that lay a popup edge on edge with its control, growing away from it: pulled back
 * by the control's whole height, from whichever side it landed on.
 */
export declare const OVER_EDGE = "data-[side=bottom]:[transform:translateY(calc(var(--anchor-height)*-1))] data-[side=top]:[transform:translateY(var(--anchor-height))]";
export declare const GlassPopupContext: import("react").Context<{
    setTrigger: (canvas: HTMLCanvasElement | null) => () => void;
    setPanel: (canvas: HTMLCanvasElement | null, hold: HTMLElement | null, cardShadow: HTMLElement | null) => () => void;
    setTempo: (next: GlassTempo | undefined) => void;
    setSurface: (next: GlassSurface) => void;
    setTokens: (tokens: PopupSizing, panel: PopupSizing) => void;
} | null>;
export declare function PopupDirectionScope({ dir, children }: {
    dir?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
export declare function usePopupTriggerProps<T extends {
    dir?: string;
}>(props: T): T & {
    dir: string | undefined;
    ref: any;
};
export declare function usePopupDirection(own?: string, anchor?: RefObject<Element | null>): GlassDirection;
export declare function usePopupPlacement(own?: string, padding?: number, anchor?: RefObject<Element | null>): {
    dir: GlassDirection;
    arrowPadding?: number;
};
/** The surface's share of the glass: the first child of the popup's content. */
export declare function GlassPopupSurface({ popup: morph }: {
    popup: GlassPopup;
}): import("react").JSX.Element;
/** The anchor's share of the glass: the first child of the control that opens the popup. */
export declare function GlassPopupAnchor({ popup }: {
    popup: GlassPopup;
}): import("react").JSX.Element;
/**
 * The label of a morphing control, coming back letter by letter the moment the surface is back in,
 * with the control's swell. `delay` (seconds) starts it that much later. Read aloud as one string.
 */
export declare function GlassPopupText({ children, delay, className, dir }: {
    children: string;
    delay?: number;
    className?: string;
    dir?: 'ltr' | 'rtl';
}): import("react").JSX.Element;
/** A control's children, each plain text among them in GlassPopupText: its label comes back letter by letter. */
export declare const spellLabel: (children: ReactNode) => (string | number | bigint | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element)[] | null | undefined;
/** One gooey popup: hand the result to its GlassPopupAnchor and GlassPopupSurface. `matchWidth` keeps the surface as wide as the anchor; `opening` picks the motion (see GlassPopupOpening) and `from` the way a morphing surface comes in (see GlassPopupFrom). */
export declare function useGlassPopup({ matchWidth, opening, from, tempo, surface, glassTokens }?: {
    glassTokens?: PopupTokens;
    matchWidth?: boolean;
    opening?: GlassPopupOpening;
    from?: GlassPopupFrom;
    tempo?: GlassTempo;
    surface?: GlassSurface;
}): GlassPopup;
export {};
