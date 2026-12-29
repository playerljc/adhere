import type { BUD, COHESION, GLOW, GLOW_BRIEF, GOOEY, LIGHT, MENU, MIRROR, MORPH, PULL, QUICK, SPRINGS } from "../liquid-glass/engine.js";
import type { CLEAR, FROSTED, HYBRID, PANEL_DARK } from "../liquid-glass/glass-surface.js";
import type { TAB_BAR } from "../liquid-glass/glass-tab-bar-motion.js";
import type { SWEEP } from "../liquid-glass/glass-sweep.js";
import type { LIGHT as WAVE_LIGHT } from "../liquid-glass/glass-wave-model.js";
import type { GATHER } from "../liquid-glass/glass-gather.js";
type Settings<T> = T extends number ? number : T extends boolean ? boolean : T extends readonly unknown[] ? T : T extends object ? {
    -readonly [K in keyof T]?: Settings<T[K]>;
} : T;
export interface GlassFaceTokens {
    frosted?: Settings<typeof FROSTED>;
    clear?: Settings<typeof CLEAR>;
    hybrid?: Settings<typeof HYBRID>;
    panelDark?: Settings<typeof PANEL_DARK>;
}
interface PressMotion {
    pressScale?: number;
    hoverScale?: number;
    hoverGrow?: number;
    maxGrowPx?: number;
}
/** All spring frequencies are in rad/s. Damping ratios use 1 for critical damping. */
export interface GlassPhysics {
    springs?: Settings<typeof SPRINGS>;
    pull?: Partial<typeof PULL>;
    bud?: Partial<typeof BUD>;
    cohesion?: Partial<typeof COHESION>;
    light?: Partial<typeof LIGHT>;
    glow?: Partial<typeof GLOW>;
    glowSmall?: Partial<typeof GLOW>;
    glowBrief?: Partial<typeof GLOW_BRIEF>;
    /** Reach in px, fade in ms. */
    mirror?: Partial<typeof MIRROR>;
    gooey?: Partial<typeof GOOEY>;
    morph?: Partial<typeof MORPH>;
    menu?: Partial<typeof MENU>;
    quick?: Settings<typeof QUICK>;
    tabBar?: Settings<typeof TAB_BAR>;
    /** Width and height changes are ratios. Hold and grace are in ms. */
    lens?: Partial<Record<'travelW' | 'travelH' | 'hold' | 'grace' | 'magnify' | 'refraction' | 'dispersion' | 'blurCenter' | 'blurEdge' | 'frostBlur', number>>;
    layer?: PressMotion & {
        dropletGap?: number;
        pulse?: number;
        pulseKick?: Partial<Record<'x' | 'y', number>>;
        pulseBend?: Partial<Record<'amount' | 'in' | 'out' | 'even' | 'back', number>>;
        overText?: Partial<Record<'tint' | 'blur' | 'in' | 'out' | 'after', number>>;
        readEvery?: number;
        swapMs?: number;
        letterMs?: number;
        letterGapMs?: number;
        revealMs?: number;
    };
    popup?: PressMotion & {
        settle?: number;
        settleGlow?: number;
        maxStretch?: number;
        letter?: Partial<Record<'duration' | 'gap' | 'blur', number>>;
        attach?: Settings<typeof SPRINGS.press>;
        letGo?: Settings<typeof SPRINGS.press>;
    };
    adapt?: {
        settle?: Partial<Record<'frosted' | 'clear' | 'hold' | 'fade', number>>;
        clear?: Partial<Record<'dim' | 'busy' | 'frost', number>>;
        shadow?: Partial<Record<'text' | 'light', number>>;
        step?: Partial<Record<'reading' | 'dim' | 'frost', number>>;
    };
    /** Stage durations in milliseconds. Durations inside wave are in seconds. */
    sweep?: Settings<typeof SWEEP>;
    /** Multipliers for the light version of a wave. */
    waveLight?: Partial<typeof WAVE_LIGHT>;
    gather?: Partial<typeof GATHER>;
}
export declare function finite(value: unknown, fallback: number, min?: number, max?: number): number;
/** Merge the known fields only. An optional field-specific bound wins over common limits. */
export declare function tune<T extends object>(defaults: T, input?: NoInfer<Settings<T>>, limits?: Record<string, [number, number]>): T;
export {};
