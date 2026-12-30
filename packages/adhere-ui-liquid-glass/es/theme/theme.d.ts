import { useRem, useToken } from "./context.js";
import { useDirection } from "./direction.js";
import { getDesignToken } from "./resolve.js";
export declare const theme: {
    useToken: typeof useToken;
    useRem: typeof useRem;
    useDirection: typeof useDirection;
    defaultDimensions: Readonly<{
        GlassAccordion: {
            readonly tileGap: 10;
            readonly tileRadius: 18;
            readonly pillRadius: 28;
            readonly triggerHeight: 56;
            readonly panelWidth: 400;
            readonly controlsWidth: 80;
        };
        GlassBadge: {
            readonly width: 64;
            readonly height: 22;
            readonly dotSize: 4;
            readonly textPadding: 4;
        };
        GlassCard: {
            readonly shadowOffset: 16.5;
            readonly shadowBlur: 36;
            readonly outerShadowOffset: 26.4;
            readonly outerShadowBlur: 55.9;
        };
        GlassCarousel: {
            readonly height: 512;
            readonly slideMaxSize: 308;
            readonly edgeMaxSize: 240;
            readonly slidePadding: 16;
            readonly iconSize: 18;
        };
        GlassCounter: {
            readonly sideBlurOffset: 2.1;
        };
        GlassDialog: {
            readonly panelWidth: 448;
            readonly alertWidth: 320;
            readonly viewportInset: 16;
            readonly iconSize: 48;
            readonly footerGap: 10;
            readonly closeSize: 48;
        };
        GlassDropdownMenu: {
            readonly triggerHeight: 40;
            readonly minWidth: 176;
            readonly sideOffset: 12;
            readonly itemHeight: 40;
        };
        GlassMenu: {
            readonly triggerHeight: 48;
            readonly minWidth: 176;
            readonly sideOffset: 8;
            readonly subMenuOffset: 14;
            readonly subMenuInset: 6;
            readonly itemHeight: 40;
        };
        GlassPopover: {
            readonly triggerHeight: 48;
            readonly width: 288;
            readonly viewportInset: 8;
            readonly closeSize: 40;
        };
        GlassTabBar: {
            readonly height: 62;
            readonly tabWidth: 86;
            readonly rowInset: 8;
            readonly pillInset: 4;
        };
        GlassTabs: {
            readonly heightSM: 28;
            readonly heightMD: 32;
            readonly heightLG: 40;
        };
        GlassToaster: {
            readonly width: 360;
            readonly viewportInset: 16;
            readonly stackGap: 10;
            readonly offset: 16;
            readonly headerHeight: 44;
            readonly headerGap: 10;
        };
        GlassToast: {
            readonly actionHeight: 32;
            readonly closeSize: 22;
        };
        GlassButton: {
            readonly heightSM: 32;
            readonly heightMD: 40;
            readonly heightLG: 48;
            readonly heightXL: 64;
            readonly gapSM: 6;
            readonly gapMD: 8;
            readonly gapLG: 8;
            readonly gapXL: 10;
            readonly paddingSM: 16;
            readonly paddingMD: 20;
            readonly paddingLG: 24;
            readonly paddingXL: 32;
        };
        GlassActionButton: {
            readonly heightSM: 32;
            readonly heightMD: 40;
            readonly heightLG: 48;
            readonly apartSM: 52;
            readonly apartMD: 65;
            readonly apartLG: 78;
            readonly mergedSM: 30;
            readonly mergedMD: 36;
            readonly mergedLG: 42;
            readonly mergedShift: 3;
            readonly labelFade: 8;
        };
        GlassButtonGroup: {
            readonly itemHeightSM: 28;
            readonly itemHeightMD: 32;
            readonly itemHeightLG: 40;
            readonly itemPaddingSM: 12;
            readonly itemPaddingMD: 14;
            readonly itemPaddingLG: 18;
            readonly gapSM: 6;
            readonly gapMD: 8;
            readonly gapLG: 8;
            readonly separatorWidth: 1;
        };
        GlassInput: {
            readonly width: 288;
            readonly heightSM: 32;
            readonly heightMD: 40;
            readonly heightLG: 48;
            readonly paddingSM: 12;
            readonly paddingMD: 16;
            readonly paddingLG: 18;
        };
        GlassSearch: {
            readonly width: 320;
            readonly height: 48;
            readonly dropletGap: 8;
            readonly bodyMin: 120;
            readonly endPadding: 14;
            readonly flowGap: 40;
            readonly flowFade: 14;
            readonly iconBlur: 7;
            readonly resultsMaxHeight: 320;
        };
        GlassSelect: {
            readonly width: 256;
            readonly height: 48;
            readonly optionHeight: 40;
            readonly popupRadius: 24;
            readonly popupOffset: 12;
            readonly searchHeight: 40;
        };
        GlassSlideToConfirm: {
            readonly thumbSM: 32;
            readonly thumbMD: 40;
            readonly thumbLG: 48;
            readonly thumbXL: 88;
            readonly inset: 4;
            readonly overflow: 16;
            readonly fillShown: 6;
            readonly swapBlur: 4;
        };
        GlassDateReel: {
            readonly rowHeight: 36;
            readonly drag: 42;
            readonly wheel: 60;
        };
        Checkbox: {
            readonly boxSM: 18;
            readonly boxMD: 22;
            readonly boxLG: 28;
        };
        Switch: {
            readonly heightSM: 22;
            readonly heightMD: 28;
            readonly heightLG: 36;
        };
        RangeSlider: {
            readonly trackSM: 8;
            readonly trackMD: 12;
            readonly trackLG: 18;
            readonly trackXL: 26;
            readonly extraHeight: 8;
            readonly minIconSize: 14;
            readonly iconOffset: 4;
        };
        Icon: {
            readonly size: 15;
        };
    }>;
    getDesignToken: typeof getDesignToken;
    defaultSeed: import("./types.js").SeedToken;
    defaultAlgorithm: import("./types.js").MappingAlgorithm;
    darkAlgorithm: import("./types.js").MappingAlgorithm;
    compactAlgorithm: import("./types.js").MappingAlgorithm;
};
