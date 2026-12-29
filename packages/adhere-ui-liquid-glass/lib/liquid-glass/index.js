"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useGlassTempo = exports.GLASS_CSS = exports.followGlass = exports.GLASS_REVEAL = exports.GlassReveal = exports.GlassSwap = exports.GlassStyles = exports.GlassLayer = exports.useGlassSurface = exports.GlassSurfaceProvider = exports.REEL = exports.GlassCounter = exports.QUICK = exports.glassTempo = exports.setGlassTempo = exports.useGlassPopup = exports.GlassPopupText = exports.GlassPopupSurface = exports.GlassPopupAnchor = exports.GlassLens = exports.GlassButtonGroupText = exports.GlassButtonGroupSeparator = exports.GlassButtonGroupItem = exports.GlassButtonGroup = exports.GlassCard = exports.GlassSlideToConfirm = exports.GlassBadge = exports.GlassTabs = exports.GlassActionButton = exports.GlassButton = void 0;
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
var glass_button_1 = require("./glass-button");
Object.defineProperty(exports, "GlassButton", { enumerable: true, get: function () { return glass_button_1.GlassButton; } });
var glass_action_button_1 = require("./glass-action-button");
Object.defineProperty(exports, "GlassActionButton", { enumerable: true, get: function () { return glass_action_button_1.GlassActionButton; } });
var glass_tabs_1 = require("./glass-tabs");
Object.defineProperty(exports, "GlassTabs", { enumerable: true, get: function () { return glass_tabs_1.GlassTabs; } });
var glass_badge_1 = require("./glass-badge");
Object.defineProperty(exports, "GlassBadge", { enumerable: true, get: function () { return glass_badge_1.GlassBadge; } });
var glass_slide_to_confirm_1 = require("./glass-slide-to-confirm");
Object.defineProperty(exports, "GlassSlideToConfirm", { enumerable: true, get: function () { return glass_slide_to_confirm_1.GlassSlideToConfirm; } });
var glass_card_1 = require("./glass-card");
Object.defineProperty(exports, "GlassCard", { enumerable: true, get: function () { return glass_card_1.GlassCard; } });
var glass_button_group_1 = require("./glass-button-group");
Object.defineProperty(exports, "GlassButtonGroup", { enumerable: true, get: function () { return glass_button_group_1.GlassButtonGroup; } });
Object.defineProperty(exports, "GlassButtonGroupItem", { enumerable: true, get: function () { return glass_button_group_1.GlassButtonGroupItem; } });
Object.defineProperty(exports, "GlassButtonGroupSeparator", { enumerable: true, get: function () { return glass_button_group_1.GlassButtonGroupSeparator; } });
Object.defineProperty(exports, "GlassButtonGroupText", { enumerable: true, get: function () { return glass_button_group_1.GlassButtonGroupText; } });
// Building blocks: GlassLens puts the travelling lens on your own tabs (Radix Tabs, a radiogroup).
var glass_lens_1 = require("./glass-lens");
Object.defineProperty(exports, "GlassLens", { enumerable: true, get: function () { return glass_lens_1.GlassLens; } });
// GlassPopup makes a popup (a select's list, a menu, a popover) one body with the control that opens it: on a neck (`stretch`), over the control (`morph`) or grown out of it (`grow`).
var glass_popup_1 = require("./glass-popup");
Object.defineProperty(exports, "GlassPopupAnchor", { enumerable: true, get: function () { return glass_popup_1.GlassPopupAnchor; } });
Object.defineProperty(exports, "GlassPopupSurface", { enumerable: true, get: function () { return glass_popup_1.GlassPopupSurface; } });
Object.defineProperty(exports, "GlassPopupText", { enumerable: true, get: function () { return glass_popup_1.GlassPopupText; } });
Object.defineProperty(exports, "useGlassPopup", { enumerable: true, get: function () { return glass_popup_1.useGlassPopup; } });
// The page's tempo: `default` (each motion at the time it was made with) or `quick` (Emil Kowalski's timings); a component's `tempo` prop overrides it.
var engine_1 = require("./engine");
Object.defineProperty(exports, "setGlassTempo", { enumerable: true, get: function () { return engine_1.setGlassTempo; } });
Object.defineProperty(exports, "glassTempo", { enumerable: true, get: function () { return engine_1.glassTempo; } });
Object.defineProperty(exports, "QUICK", { enumerable: true, get: function () { return engine_1.QUICK; } });
// GlassCounter is a number whose digits roll to their new value on drums (the value beside a RangeSlider's label); not glass.
var glass_counter_1 = require("./glass-counter");
Object.defineProperty(exports, "GlassCounter", { enumerable: true, get: function () { return glass_counter_1.GlassCounter; } });
Object.defineProperty(exports, "REEL", { enumerable: true, get: function () { return glass_counter_1.REEL; } });
// Which glass everything is made of: the kit's own `liquid`, the milky `frosted` or `hybrid`, per component or for all inside a provider.
var glass_surface_1 = require("./glass-surface");
Object.defineProperty(exports, "GlassSurfaceProvider", { enumerable: true, get: function () { return glass_surface_1.GlassSurfaceProvider; } });
Object.defineProperty(exports, "useGlassSurface", { enumerable: true, get: function () { return glass_surface_1.useGlassSurface; } });
var glass_layer_1 = require("./glass-layer");
Object.defineProperty(exports, "GlassLayer", { enumerable: true, get: function () { return glass_layer_1.GlassLayer; } });
Object.defineProperty(exports, "GlassStyles", { enumerable: true, get: function () { return glass_layer_1.GlassStyles; } });
Object.defineProperty(exports, "GlassSwap", { enumerable: true, get: function () { return glass_layer_1.GlassSwap; } });
Object.defineProperty(exports, "GlassReveal", { enumerable: true, get: function () { return glass_layer_1.GlassReveal; } });
Object.defineProperty(exports, "GLASS_REVEAL", { enumerable: true, get: function () { return glass_layer_1.GLASS_REVEAL; } });
Object.defineProperty(exports, "followGlass", { enumerable: true, get: function () { return glass_layer_1.followGlass; } });
Object.defineProperty(exports, "GLASS_CSS", { enumerable: true, get: function () { return glass_layer_1.GLASS_CSS; } });
Object.defineProperty(exports, "useGlassTempo", { enumerable: true, get: function () { return glass_layer_1.useGlassTempo; } });
