export declare const glassShapes: readonly ["rounded", "rectangle", "circle", "ellipse"];
export type GlassShape = (typeof glassShapes)[number];
export type RefractionMap = {
    /** PNG data URL: R/G hold the x/y sample offset around 0.5. */
    href: string;
    /** feDisplacementMap scale that decodes the offsets back to px. */
    scale: number;
};
/**
 * Offsets follow the reference shader: -dir · strength · ratio⁸, where strength is a
 * fraction of `basis` (the reference used its full-window canvas).
 */
export declare function createRefractionMap(shape: GlassShape, width: number, height: number, radius: number, strength: number, basis: {
    width: number;
    height: number;
}): RefractionMap | null;
