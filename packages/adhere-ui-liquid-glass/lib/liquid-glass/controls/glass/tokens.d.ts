export type GlassThemeName = 'light' | 'dark';
export type GlassTokens = {
    /** Page color the glass refracts where nothing is drawn beneath it. */
    surface: string;
    track: string;
    accent: string;
    accentDeep: string;
    frostCenter: string;
    frostEdge: string;
    text: string;
    textMuted: string;
    well: string;
};
export type ControlPalette = Partial<GlassTokens> & {
    check?: string;
};
export type ResolvedPalette = GlassTokens & {
    check: string;
};
export declare const glassTokens: Record<GlassThemeName, GlassTokens>;
export declare function resolvePalette(canvas: HTMLCanvasElement, mode: GlassThemeName, colors?: ControlPalette): ResolvedPalette;
/** Canvas can keep alpha, while the shader takes a solid RGB backdrop. */
export declare function shaderColor(color: string, background: string): [number, number, number];
