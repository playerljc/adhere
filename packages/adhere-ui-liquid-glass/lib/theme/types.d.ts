import type { ReactNode } from 'react';
import type { ControlPalette } from "../liquid-glass/controls/glass/tokens.js";
import type { GlassTempo } from "../liquid-glass/engine.js";
import type { GlassMaterial, GlassOptics } from "../liquid-glass/glass-layer.js";
import type { GlassSurface } from "../liquid-glass/glass-surface.js";
import type { ComponentTokens } from "./components.js";
import type { ControlTokens } from "./controls.js";
import type { GlassDimensions } from "./dimensions.js";
import type { GlassFaceTokens, GlassPhysics } from "./engine.js";
import type { AdhereMedia, GlassRemConfig } from "./rem.js";
export type ThemeSource = 'adhere' | 'antd';
export type GlassDirection = 'ltr' | 'rtl';
export type GlassDirectionMode = GlassDirection | 'auto';
export type GlassDirectionPriority = readonly ['host', 'locale'] | readonly ['locale', 'host'];
export type ThemeMode = 'light' | 'dark';
export type GlassLength = number | string;
export interface SeedToken {
    mode: ThemeMode;
    colorPrimary: string;
    colorSuccess: string;
    colorError: string;
    colorInfo: string;
    colorWarning: string;
    colorTextBase: string;
    colorBgBase: string;
    fontFamily: string;
    fontSize: GlassLength;
    fontWeightStrong: number;
    lineWidth: GlassLength;
    lineType: string;
    borderRadius: GlassLength;
    controlHeight: GlassLength;
    sizeUnit: number;
    sizeStep: number;
    zIndexPopupBase: number;
    motion: boolean;
    motionUnit: number;
    motionBase: number;
    motionEaseInOut: string;
}
export type ColorSeed = 'colorPrimary' | 'colorSuccess' | 'colorError' | 'colorInfo' | 'colorWarning';
type Palette = Record<`${ColorSeed}${'Bg' | 'BgHover' | 'Border' | 'BorderHover' | 'Hover' | 'Active' | 'Text' | 'TextHover' | 'TextActive'}`, string>;
type Sizes = 'XXS' | 'XS' | 'SM' | 'MD' | 'LG' | 'XL' | 'XXL';
export interface MapToken extends SeedToken, Palette, Record<`size${Sizes}`, number> {
    fontSizeSM: GlassLength;
    fontSizeLG: GlassLength;
    fontSizeXL: GlassLength;
    lineHeight: number;
    borderRadiusXS: GlassLength;
    borderRadiusSM: GlassLength;
    borderRadiusLG: GlassLength;
    controlHeightXS: GlassLength;
    controlHeightSM: GlassLength;
    controlHeightLG: GlassLength;
    colorText: string;
    colorTextSecondary: string;
    colorTextTertiary: string;
    colorTextQuaternary: string;
    colorBgContainer: string;
    colorBgElevated: string;
    colorBgLayout: string;
    colorBgMask: string;
    colorBorder: string;
    colorBorderSecondary: string;
    colorFill: string;
    colorFillSecondary: string;
    colorFillTertiary: string;
    colorFillQuaternary: string;
    motionDurationFast: string;
    motionDurationMid: string;
    motionDurationSlow: string;
}
export interface AliasToken extends MapToken, Record<`${'padding' | 'margin'}${Sizes | ''}`, GlassLength> {
    colorTextPlaceholder: string;
    colorTextDisabled: string;
    colorTextLightSolid: string;
    colorBgContainerDisabled: string;
    colorSplit: string;
    colorLink: string;
    colorLinkHover: string;
    colorLinkActive: string;
    controlOutline: string;
    controlOutlineWidth: GlassLength;
    boxShadow: string;
    boxShadowSecondary: string;
}
export interface LiquidGlassToken extends AliasToken {
    /** 不指定材质时，每个组件保留自身的材质选择逻辑。 */
    glassSurface?: GlassSurface;
    glassMaterial?: GlassMaterial;
    glassBlur?: number;
    glassTint?: number;
    glassTintColor?: string;
    glassSaturation?: number;
    /** 相对于各自原始折射强度的倍率。 */
    glassRefraction?: number;
    glassDispersion?: number;
    glassShadow?: number;
    glassTempo?: GlassTempo;
    glassPalette?: ControlPalette;
    glassPhysics?: GlassPhysics;
    glassFace?: GlassFaceTokens;
    optics?: GlassOptics;
}
export type MappingAlgorithm = (seed: SeedToken, previous?: MapToken) => MapToken;
export type ThemeAlgorithm = MappingAlgorithm | readonly MappingAlgorithm[];
export type GlobalToken = LiquidGlassToken;
type CompoundName = `GlassButtonGroup${'Item' | 'Separator' | 'Text'}` | 'GlassInputError' | 'GlassTabBarPanel' | `GlassAccordion${'List' | 'Item' | 'Trigger' | 'Content' | 'Previous' | 'Next' | 'Close'}` | `GlassCarousel${'Slides' | 'Item' | 'Controls' | 'Indicators' | 'Play' | 'Previous' | 'Next'}` | `GlassDropdownMenu${'Trigger' | 'Content' | 'Item' | 'Separator'}` | `GlassMenu${'Trigger' | 'Content' | 'Item' | 'CheckboxItem' | 'RadioGroup' | 'RadioItem' | 'Group' | 'Label' | 'Shortcut' | 'Separator' | 'Sub' | 'SubTrigger' | 'SubContent'}` | `GlassPopover${'Trigger' | 'Content' | 'Title' | 'Description' | 'Close'}` | `GlassDialog${'Trigger' | 'Content' | 'Icon' | 'Title' | 'Description' | 'Footer' | 'Close'}` | `GlassToast${'Title' | 'Description' | 'Action' | 'Close'}`;
type RenderingName = 'GlassLayer' | 'GlassLens' | 'GlassReveal' | 'GlassSwap' | 'GlassPopup' | 'GlassPopupAnchor' | 'GlassPopupSurface' | 'GlassPopupText';
type Families = ComponentTokens & ControlTokens;
type FamilyName<K extends string> = K extends keyof Families ? K : {
    [P in keyof Families]: K extends `${P}${string}` ? P : never;
}[keyof Families];
export type GlassComponentName = keyof Families | CompoundName | RenderingName;
export type ComponentsConfig = {
    [K in GlassComponentName]?: Partial<LiquidGlassToken> & (K extends RenderingName ? {} : Partial<Families[FamilyName<K>]>) & {
        algorithm?: boolean | ThemeAlgorithm;
        dimensions?: Partial<GlassDimensions<K>>;
    };
};
export interface LiquidGlassThemeConfig {
    token?: Partial<LiquidGlassToken>;
    algorithm?: ThemeAlgorithm;
    components?: ComponentsConfig;
    inherit?: boolean;
    cssVar?: boolean | {
        prefix?: string;
        key?: string;
    };
}
export type ThemeConfig = LiquidGlassThemeConfig;
export interface LiquidGlassProviderProps {
    children?: ReactNode;
    /** 省略时继承上层配置，auto 从当前语言重新判断。 */
    direction?: GlassDirectionMode;
    /** 只控制方向来源，默认宿主显式方向优先。 */
    directionPriority?: GlassDirectionPriority;
    /** 可选的方向容器，默认不改变 DOM 层级。 */
    wrapper?: boolean;
    theme?: LiquidGlassThemeConfig;
    /** 传入设计稿宽度或具名断点开启换算，false 显式使用 px。 */
    rem?: false | GlassRemConfig;
    /** 从优先级高到低。未列出的来源不参与合并。 */
    priority?: readonly ThemeSource[];
    /** 自定义 CSP 的 style nonce。 */
    nonce?: string;
}
export type HostSources = Partial<Record<ThemeSource, Partial<LiquidGlassToken>>> & {
    media?: AdhereMedia;
};
export {};
