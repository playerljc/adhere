import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger, createAccordionController } from '@ui-sdk/react/accordion';
import { type ComponentProps, type ReactNode } from 'react';
import { type GlassTempo } from "./engine.js";
import { type GlassButtonProps } from "./glass-button.js";
import { type GlassOptics } from "./glass-layer.js";
export { createAccordionController };
export type GlassAccordionVariant = 'pills' | 'tiles';
export type GlassAccordionProps = {
    children?: ReactNode;
    className?: string;
    /** `pills` (default): pills that each open into a card. `tiles`: a block of tiles that part to let one open. */
    variant?: GlassAccordionVariant;
    /** Tiles: whether the height goes a little past its size before it settles (default true). `false`: it settles without a bounce. */
    bounce?: boolean;
    /** `quick`: a pill grows into its card in 300 ms and shrinks in 250, tiles part and close in 250 with a subtler bounce (Emil Kowalski's timings), not 450 ms and about 650. Default: the page's tempo (`setGlassTempo`), else `default`. */
    tempo?: GlassTempo;
    /** The glass: how much tint covers the page (0–1, default 0.6: white on a light page; on a dark one the controls' grey, 0.7). */
    tint?: number;
    /** The glass: how much the page is frosted, in px like CSS `blur()` (default 10.25). */
    blur?: number;
    /** Fine-tuning of the glass: tint colour, the rim line, frost mix, bend. Merged over the accordion's own. */
    optics?: GlassOptics;
} & Omit<ComponentProps<typeof Accordion>, 'children' | 'className' | 'render'>;
export type GlassAccordionListProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<'div'>, 'children' | 'className'>;
export type GlassAccordionItemProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof AccordionItem>, 'children' | 'className' | 'render'>;
export type GlassAccordionTriggerProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof AccordionTrigger>, 'children' | 'className' | 'render'>;
export type GlassAccordionContentProps = {
    children?: ReactNode;
    className?: string;
} & Omit<ComponentProps<typeof AccordionPanel>, 'children' | 'className' | 'render'>;
/** The up, down and close buttons. `children` replaces the icon. */
export type GlassAccordionControlProps = {
    children?: ReactNode;
    className?: string;
} & Omit<GlassButtonProps, 'children' | 'className' | 'disabled' | 'focusableWhenDisabled' | 'asChild'>;
export declare function GlassAccordion({ children, className, variant, bounce, tint: ownTint, blur: ownBlur, optics: ownOptics, tempo, controller: given, onKeyDown, ...options }: GlassAccordionProps): import("react").JSX.Element;
/** The pills, one under the other, each as wide as its own label. (The tiles need no list.) */
export declare function GlassAccordionList({ children, className, ...rest }: GlassAccordionListProps): import("react").JSX.Element;
/** One item: a trigger and the content it opens. `value` names it in the accordion's `value`. */
export declare function GlassAccordionItem({ children, className, style, value, ...rest }: GlassAccordionItemProps): import("react").JSX.Element;
/**
 * The label: a button in a heading (an `h3`) that opens its item. A pill's carries a plus, and
 * goes while its card is open; a tile's carries an arrow that turns over, and closes the tile too.
 */
export declare function GlassAccordionTrigger({ children, className, ...rest }: GlassAccordionTriggerProps): import("react").JSX.Element;
/**
 * The content. It leaves the page while closed; `keepMounted` keeps it, hidden, and
 * `hiddenUntilFound` lets find in page open it (both can be set on the accordion for all).
 * A card takes focus as it opens.
 */
export declare function GlassAccordionContent({ children, className, ...rest }: GlassAccordionContentProps): import("react").JSX.Element;
/** Opens the item above the open one, without closing the card. Dimmed when there is none. */
export declare function GlassAccordionPrevious({ children, onClick, ...rest }: GlassAccordionControlProps): import("react").JSX.Element;
/** Opens the item below the open one, without closing the card. Dimmed when there is none. */
export declare function GlassAccordionNext({ children, onClick, ...rest }: GlassAccordionControlProps): import("react").JSX.Element;
/** Closes the open card, and focus returns to its pill. */
export declare function GlassAccordionClose({ children, onClick, ...rest }: GlassAccordionControlProps): import("react").JSX.Element;
export default GlassAccordion;
