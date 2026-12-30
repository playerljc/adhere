"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.displaySizes = void 0;
// Fixed design lengths, in CSS px. Layout percentages and measured DOM geometry stay local.
exports.displaySizes = {
    GlassAccordion: {
        tileGap: 10,
        tileRadius: 18,
        pillRadius: 28,
        triggerHeight: 56,
        panelWidth: 400,
        controlsWidth: 80,
    },
    GlassBadge: { width: 64, height: 22, dotSize: 4, textPadding: 4 },
    GlassCard: { shadowOffset: 16.5, shadowBlur: 36, outerShadowOffset: 26.4, outerShadowBlur: 55.9 },
    GlassCarousel: {
        height: 512,
        slideMaxSize: 308,
        edgeMaxSize: 240,
        slidePadding: 16,
        iconSize: 18,
    },
    GlassCounter: { sideBlurOffset: 2.1 },
    GlassDialog: {
        panelWidth: 448,
        alertWidth: 320,
        viewportInset: 16,
        iconSize: 48,
        footerGap: 10,
        closeSize: 48,
    },
    GlassDropdownMenu: { triggerHeight: 40, minWidth: 176, sideOffset: 12, itemHeight: 40 },
    GlassMenu: {
        triggerHeight: 48,
        minWidth: 176,
        sideOffset: 8,
        subMenuOffset: 14,
        subMenuInset: 6,
        itemHeight: 40,
    },
    GlassPopover: { triggerHeight: 48, width: 288, viewportInset: 8, closeSize: 40 },
    GlassTabBar: { height: 62, tabWidth: 86, rowInset: 8, pillInset: 4 },
    GlassTabs: { heightSM: 28, heightMD: 32, heightLG: 40 },
    GlassToaster: {
        width: 360,
        viewportInset: 16,
        stackGap: 10,
        offset: 16,
        headerHeight: 44,
        headerGap: 10,
    },
    GlassToast: { actionHeight: 32, closeSize: 22 },
};
