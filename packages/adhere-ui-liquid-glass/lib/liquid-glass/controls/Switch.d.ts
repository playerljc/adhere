import { type Theme } from "./shared.js";
export type SwitchProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: string;
    description?: string;
    theme?: Theme;
    /** Checked track fill. Accepts CSS colors and local custom properties. */
    color?: string;
    size?: 'sm' | 'md' | 'lg';
    labelSide?: 'left' | 'right';
    disabled?: boolean;
    /** Submits with the form around it under this name while on. */
    name?: string;
    /** Pressed lens size relative to the resting knob. */
    lensScale?: number;
    refraction?: number;
    knobBounce?: number;
};
export declare function Switch({ checked, onChange, label: ownLabel, description, theme, color, size, labelSide, disabled, name, lensScale: ownScale, refraction, knobBounce, }: SwitchProps): import("react").JSX.Element;
export default Switch;
