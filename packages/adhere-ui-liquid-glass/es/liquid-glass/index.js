// Liquid Glass — glass components (React 19 + Tailwind CSS v4), drawn by one dependency-free engine.
// GlassButton and GlassTabs take their behaviour from UI SDK (@ui-sdk/core, @ui-sdk/react).
// Copy the whole `liquid-glass/` folder, or install with the shadcn CLI (see README).
//
//   GlassButton        press   — swells under the pointer, bends the page behind it
//   GlassActionButton  merge   — its arrow is a droplet that melts in when pressed, and stays
//   GlassTabs          travel  — the selection travels as a magnifying lens
//   GlassBadge         flow    — text flows through the glass
//   GlassSlideToConfirm drag  — drag the glass thumb to the end to confirm
//   GlassCard          hold    — a card of glass: holds your content, its rim bends what slides behind
//   GlassButtonGroup   share   — related actions share one body of glass
export { GlassButton } from "./glass-button.js";
export { GlassActionButton } from "./glass-action-button.js";
export { GlassTabs } from "./glass-tabs.js";
export { GlassBadge } from "./glass-badge.js";
export { GlassSlideToConfirm } from "./glass-slide-to-confirm.js";
export { GlassCard } from "./glass-card.js";
export { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassButtonGroupText, } from "./glass-button-group.js";
// Building blocks: GlassLens puts the travelling lens on your own tabs (Radix Tabs, a radiogroup).
export { GlassLens } from "./glass-lens.js";
// GlassPopup makes a popup (a select's list, a menu, a popover) one body with the control that opens it: on a neck (`stretch`), over the control (`morph`) or grown out of it (`grow`).
export { GlassPopupAnchor, GlassPopupSurface, GlassPopupText, useGlassPopup } from "./glass-popup.js";
// The page's tempo: `default` (each motion at the time it was made with) or `quick` (Emil Kowalski's timings); a component's `tempo` prop overrides it.
export { setGlassTempo, glassTempo, QUICK } from "./engine.js";
// GlassCounter is a number whose digits roll to their new value on drums (the value beside a RangeSlider's label); not glass.
export { GlassCounter, REEL } from "./glass-counter.js";
// Which glass everything is made of: the kit's own `liquid`, the milky `frosted` or `hybrid`, per component or for all inside a provider.
export { GlassSurfaceProvider, useGlassSurface } from "./glass-surface.js";
export { GlassLayer, GlassStyles, GlassSwap, GlassReveal, GLASS_REVEAL, followGlass, GLASS_CSS, useGlassTempo } from "./glass-layer.js";
