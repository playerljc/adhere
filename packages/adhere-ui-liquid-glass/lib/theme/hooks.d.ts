import { type SweepOptions } from "../liquid-glass/glass-sweep.js";
export declare function useLiquidGlass(): {
    toast: import("@ui-sdk/core/renderer", { with: { "resolution-mode": "import" } }).Toaster<import("react").ReactNode>;
    sweepPage: (options: SweepOptions) => boolean;
};
