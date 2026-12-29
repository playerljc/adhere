import type { GlassPhysics } from "./engine.js";
import type { GlassOptics } from "../liquid-glass/glass-layer.js";
import type { LiquidGlassToken } from "./types.js";
type Spring = {
    omega?: number;
    zeta?: number;
};
type WeightedSpring = {
    mass?: number;
    stiffness?: number;
    damping?: number;
};
type Response = {
    response?: number;
    damping?: number;
};
type PopupMotion = GlassPhysics['popup'] & Pick<GlassPhysics, 'gooey' | 'morph' | 'menu'>;
export declare function componentOptics(defaults: GlassOptics, tokens: Partial<LiquidGlassToken>, own?: GlassOptics): GlassOptics | undefined;
export declare const componentRanges: Record<string, [number, number]>;
/** Component-specific tokens. Dimensions are CSS px unless otherwise indicated. */
export interface ComponentTokens {
    GlassButton: {
        iconGap?: number;
        tintedBg?: string;
        pull?: boolean;
    };
    GlassActionButton: {
        arrowSize?: number;
        pendingColor?: string;
        successColor?: string;
        errorColor?: string;
        /** Milliseconds. */
        swapDuration?: number;
    };
    GlassButtonGroup: {
        itemPadding?: number;
        separatorColor?: string;
        separatorWidth?: number;
        textColor?: string;
    };
    GlassSlideToConfirm: {
        thumbSize?: number;
        trackColor?: string;
        hintColor?: string;
        neck?: {
            slope?: number;
            pinch?: number;
        };
        squash?: number;
        tailSpring?: Spring;
        membraneSpring?: Spring;
        whitenSpring?: Spring;
        drawSpring?: Spring;
        returnSpring?: Spring;
    };
    GlassBadge: {
        dotColor?: string;
        speed?: number;
        hoverSpeed?: number;
        hoverAcceleration?: number;
    };
    GlassCard: {
        surface?: 'liquid' | 'frosted' | 'hybrid' | 'clear';
        tintAmount?: 'clear' | 'default' | 'tinted' | number;
        tintColor?: string;
        adaptive?: boolean;
    };
    /** Durations are ms, sideOffset and centerBlur are em. */
    GlassCounter: {
        stepDur?: number;
        stagger?: number;
        anticDur?: number;
        landDur?: number;
        sideOffset?: number;
        centerBlur?: number;
    };
    /** Angle in radians, radius in rows, stagger in seconds, drag and wheel in px per row. */
    GlassDateReel: {
        rowHeight?: number;
        selectedBg?: string;
        angle?: number;
        radius?: number;
        drag?: number;
        wheel?: number;
        friction?: number;
        stagger?: number;
        spring?: Spring;
        wheelSpring?: Spring;
    };
    GlassInput: {
        inputPadding?: number;
        placeholderColor?: string;
        errorColor?: string;
        shake?: boolean | {
            x?: number[];
            ms?: number;
            ease?: string;
        };
        errorSpring?: {
            bounce?: number;
            visualDuration?: number;
        };
        hideAfter?: number;
    };
    GlassSearch: {
        resultBg?: string;
        activeItemBg?: string;
        opening?: WeightedSpring;
        closing?: WeightedSpring;
        flowSpeed?: number;
        rowMs?: number;
        rowBackMs?: number;
    };
    GlassSelect: {
        optionHeight?: number;
        optionActiveBg?: string;
        optionSelectedColor?: string;
        popupRadius?: number;
        popupMotion?: PopupMotion;
    };
    GlassTabs: {
        itemGap?: number;
        itemPadding?: number;
        activeColor?: string;
        activeBg?: string;
        lensMotion?: GlassPhysics['lens'];
    };
    GlassTabBar: {
        activeColor?: string;
        panelBg?: string;
        lens?: 'frosted' | 'liquid';
        settle?: Response;
        follow?: Response;
        lift?: number;
        hang?: number;
    };
    GlassAccordion: {
        itemGap?: number;
        itemRadius?: number;
        triggerPadding?: number;
        contentPadding?: number;
        morph?: {
            seconds?: number;
            closeSeconds?: number;
        };
        tileSpring?: {
            stiffness?: number;
            damping?: number;
        };
    };
    GlassCarousel: {
        indicatorSize?: number;
        controlColor?: string;
        edgeBlur?: number;
        glide?: number;
        bend?: boolean | {
            push?: number;
            reach?: number;
            swell?: number;
            swellReach?: number;
            bow?: number;
            depth?: number;
            split?: number;
        };
        arriveSpring?: Spring;
    };
    GlassDropdownMenu: {
        contentPadding?: number;
        itemHeight?: number;
        itemHoverBg?: string;
        separatorColor?: string;
        popupMotion?: PopupMotion;
    };
    GlassMenu: {
        itemFocusBg?: string;
        selectedColor?: string;
        labelColor?: string;
        shortcutColor?: string;
        subMenuOffset?: number;
        separatorColor?: string;
        popupMotion?: PopupMotion;
    };
    GlassPopover: {
        contentPadding?: number;
        titleColor?: string;
        descriptionColor?: string;
        closeSize?: number;
        popupMotion?: PopupMotion;
    };
    GlassDialog: {
        maskOpacity?: number;
        panelWidth?: number | string;
        alertWidth?: number | string;
        panelRadius?: number;
        iconSize?: number;
        footerGap?: number;
        closeSize?: number;
    };
    GlassToaster: {
        offset?: number;
        stackGap?: number;
        haze?: {
            x?: number;
            top?: number;
            bottom?: number;
            rampX?: number;
            rampTop?: number;
            rampBottom?: number;
            layers?: number;
            peak?: number;
        };
        arrive?: WeightedSpring & {
            wait?: number;
            from?: number;
            haze?: number;
        };
        leave?: {
            time?: number;
            blur?: number;
            scale?: number;
        };
    };
    GlassToast: {
        titleColor?: string;
        descriptionColor?: string;
        actionColor?: string;
        closeSize?: number;
    };
}
export {};
