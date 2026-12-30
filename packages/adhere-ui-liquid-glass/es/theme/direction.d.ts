import { type ReactNode, type RefObject } from 'react';
import type { GlassDirection, GlassDirectionPriority } from "./types.js";
/** dir is omitted when DOM inheritance is the only source, including the first server render. */
export declare function useDirection(own?: string, ref?: RefObject<Element | null>): {
    dir: GlassDirection | undefined;
    direction: GlassDirection;
    isRTL: boolean;
};
interface DirectionScopeProps {
    dir?: string;
    host?: GlassDirection;
    lang?: string;
    priority?: GlassDirectionPriority;
    wrapper?: boolean;
    children?: ReactNode;
}
/** Carry the policy, not only its result: descendants can change the host/locale order. */
export declare function DirectionScope({ dir, host, lang, priority, wrapper, children, }: DirectionScopeProps): import("react").JSX.Element;
export {};
