import { type SweepFrom, type SweepOptions } from "../liquid-glass/glass-sweep.js";
export declare function useLiquidGlass(): {
    toast: import("@ui-sdk/core/renderer", { with: { "resolution-mode": "import" } }).Toaster<import("react").ReactNode>;
    sweepPage: (options: SweepOptions) => boolean;
    sweepFrom: (control: Element, from?: SweepFrom) => Pick<SweepOptions, "span" | "at" | "keep" | "under" | "from" | "above">;
    warmSweep: (control?: Element, from?: SweepFrom) => () => void;
    pullPage: (control: Element, from?: SweepFrom) => () => void;
};
