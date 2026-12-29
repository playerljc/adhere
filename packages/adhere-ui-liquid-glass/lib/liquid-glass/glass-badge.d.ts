export type GlassBadgeProps = {
    children: string;
    /** Separator colour (CSS). Default: the text colour. */
    dotColor?: string;
    /** Loops per second at rest. */
    speed?: number;
    /** Opacity of the tint over the backdrop (0–1). */
    tint?: number;
    className?: string;
};
export declare function GlassBadge({ children, dotColor: ownDot, speed: ownSpeed, tint: ownTint, className }: GlassBadgeProps): import("react").JSX.Element;
export default GlassBadge;
