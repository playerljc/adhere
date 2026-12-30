import type { GlassDirection } from "../../theme/types.js";
export declare const iconNames: readonly ["sun", "moon", "plus", "minus", "check", "close", "search", "arrow-right", "chevron-down", "settings", "bell", "volume", "sparkle"];
export type IconName = (typeof iconNames)[number];
export declare const iconShapes: Record<IconName, {
    paths: string[];
    circles?: [number, number, number][];
}>;
export type IconProps = {
    dir?: GlassDirection;
    name?: IconName;
    size?: number;
    strokeWidth?: number;
    color?: string;
    className?: string;
};
export declare function Icon({ name, size: ownSize, strokeWidth, color, className, dir }: IconProps): import("react").JSX.Element;
export default Icon;
